-- Espace administrateur de Mèche (décembre 2026)
-- Les admins sont listés dans public.admins (ajout à la main dans le SQL Editor, jamais depuis l'app).
-- L'app n'a aucun accès direct aux tables : elle appelle les fonctions admin_*, qui vérifient
-- d'abord que la personne connectée est admin. Chaque action qui modifie un compte est journalisée.

create table if not exists public.admins (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create table if not exists public.admin_log (
  id        bigint generated always as identity primary key,
  admin_id  uuid references auth.users (id) on delete set null,
  action    text not null,
  target    text,
  details   jsonb,
  at        timestamptz not null default now()
);
alter table public.admin_log enable row level security;
revoke all on public.admin_log from anon, authenticated;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

create or replace function public.admin_guard()
returns void language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'Accès réservé à l''administrateur' using errcode = '42501';
  end if;
end $$;

-- Chiffres clés
create or replace function public.admin_stats()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare r jsonb;
begin
  perform public.admin_guard();
  select jsonb_build_object(
    'users', (select count(*) from auth.users),
    'new_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'active_7d', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'pro_active', (select count(*) from public.subscriptions where status = 'active' and current_period_end > now() and plan_id <> 'gratuit'),
    'pro_by_plan', coalesce((select jsonb_object_agg(plan_id, n) from (
        select plan_id, count(*) n from public.subscriptions
        where status = 'active' and current_period_end > now() group by plan_id) s), '{}'::jsonb),
    'paid_30d', coalesce((select jsonb_object_agg(currency, total) from (
        select currency, sum(amount) total from public.payments
        where status = 'paid' and provider <> 'test' and paid_at > now() - interval '30 days' group by currency) p), '{}'::jsonb),
    'payments_30d', (select count(*) from public.payments where status = 'paid' and provider <> 'test' and paid_at > now() - interval '30 days'),
    'pending', (select count(*) from public.payments where status = 'pending' and created_at > now() - interval '2 days'),
    'by_country', coalesce((select jsonb_object_agg(coalesce(country, '?'), n) from (
        select country, count(*) n from public.profiles group by country) c), '{}'::jsonb)
  ) into r;
  return r;
end $$;

-- Liste des comptes (recherche par e-mail ou pseudo)
create or replace function public.admin_users(q text default '', lim int default 100)
returns table (email text, created_at timestamptz, last_sign_in_at timestamptz, display_name text, country text,
               plan_id text, status text, period_end timestamptz, provider text)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  return query
    select u.email::text, u.created_at, u.last_sign_in_at, p.display_name, p.country,
           s.plan_id, s.status, s.current_period_end, s.provider
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.subscriptions s on s.user_id = u.id
    where coalesce(q, '') = '' or u.email ilike '%' || q || '%' or p.display_name ilike '%' || q || '%'
    order by u.created_at desc
    limit least(greatest(coalesce(lim, 100), 1), 500);
end $$;

-- Derniers paiements
create or replace function public.admin_payments(lim int default 50)
returns table (created_at timestamptz, email text, plan_id text, provider text, amount numeric, currency text,
               status text, paid_at timestamptz, provider_ref text)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  return query
    select pa.created_at, u.email::text, pa.plan_id, pa.provider, pa.amount, pa.currency, pa.status, pa.paid_at, pa.provider_ref
    from public.payments pa left join auth.users u on u.id = pa.user_id
    order by pa.created_at desc
    limit least(greatest(coalesce(lim, 50), 1), 300);
end $$;

-- Donner (ou prolonger) le Pro à un compte
create or replace function public.admin_set_pro(target_email text, days int, plan text default 'pro-1m')
returns timestamptz language plpgsql security definer set search_path = public, auth as $$
declare uid uuid; base timestamptz; fin timestamptz;
begin
  perform public.admin_guard();
  if days is null or days < 1 or days > 366 then raise exception 'Durée entre 1 et 366 jours'; end if;
  if plan = 'gratuit' or not exists (select 1 from public.plans where id = plan) then raise exception 'Offre inconnue'; end if;
  select id into uid from auth.users where lower(email) = lower(trim(target_email));
  if uid is null then raise exception 'Aucun compte avec cet e-mail'; end if;
  select greatest(current_period_end, now()) into base from public.subscriptions
    where user_id = uid and status = 'active';
  fin := coalesce(base, now()) + make_interval(days => days);
  insert into public.subscriptions (user_id, plan_id, status, current_period_end, provider, updated_at)
    values (uid, plan, 'active', fin, 'admin', now())
  on conflict (user_id) do update set plan_id = excluded.plan_id, status = 'active',
    current_period_end = excluded.current_period_end, provider = 'admin', updated_at = now();
  insert into public.admin_log (admin_id, action, target, details)
    values (auth.uid(), 'set_pro', lower(trim(target_email)), jsonb_build_object('days', days, 'plan', plan, 'until', fin));
  return fin;
end $$;

-- Retirer le Pro
create or replace function public.admin_revoke_pro(target_email text)
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  perform public.admin_guard();
  select id into uid from auth.users where lower(email) = lower(trim(target_email));
  if uid is null then raise exception 'Aucun compte avec cet e-mail'; end if;
  update public.subscriptions set status = 'canceled', updated_at = now() where user_id = uid;
  insert into public.admin_log (admin_id, action, target) values (auth.uid(), 'revoke_pro', lower(trim(target_email)));
end $$;

-- Journal des actions d'admin
create or replace function public.admin_journal(lim int default 50)
returns table (at timestamptz, admin_email text, action text, target text, details jsonb)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  return query
    select l.at, u.email::text, l.action, l.target, l.details
    from public.admin_log l left join auth.users u on u.id = l.admin_id
    order by l.at desc limit least(greatest(coalesce(lim, 50), 1), 300);
end $$;

revoke all on function public.is_admin(), public.admin_guard(), public.admin_stats(), public.admin_users(text, int),
  public.admin_payments(int), public.admin_set_pro(text, int, text), public.admin_revoke_pro(text), public.admin_journal(int)
  from public, anon;
revoke all on function public.admin_guard() from authenticated;  -- appelée seulement par les fonctions admin_*
grant execute on function public.is_admin(), public.admin_stats(), public.admin_users(text, int),
  public.admin_payments(int), public.admin_set_pro(text, int, text), public.admin_revoke_pro(text), public.admin_journal(int)
  to authenticated;
