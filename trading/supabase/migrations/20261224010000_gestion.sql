-- Gestion globale de l'app (décembre 2026) : bloquer un compte, fermer les inscriptions, annonce, mode maintenance.
-- Tout passe par des fonctions admin_* (réservées aux comptes de public.admins) et chaque action est journalisée.

-- 1. Comptes bloqués
create table if not exists public.blocked_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  reason  text check (char_length(reason) <= 200),
  at      timestamptz not null default now()
);
alter table public.blocked_users enable row level security;
revoke all on public.blocked_users from anon, authenticated;

create or replace function public.is_blocked()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.blocked_users where user_id = auth.uid());
$$;
revoke all on function public.is_blocked() from public, anon;
grant execute on function public.is_blocked() to authenticated;

-- Effet immédiat, même si la personne a encore une session ouverte
drop policy if exists "compte bloqué" on public.progress;
create policy "compte bloqué" on public.progress as restrictive for all to authenticated
  using (not public.is_blocked()) with check (not public.is_blocked());
drop policy if exists "compte bloqué" on public.real_orders;
create policy "compte bloqué" on public.real_orders as restrictive for all to authenticated
  using (not public.is_blocked()) with check (not public.is_blocked());

create or replace function public.refuse_blocked()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from public.blocked_users where user_id = new.user_id) then
    raise exception 'Compte suspendu' using errcode = '42501';
  end if;
  return new;
end $$;
revoke all on function public.refuse_blocked() from public, anon, authenticated;
drop trigger if exists payments_blocked on public.payments;
create trigger payments_blocked before insert on public.payments for each row execute function public.refuse_blocked();
drop trigger if exists scores_blocked on public.scores;
create trigger scores_blocked before insert or update on public.scores for each row execute function public.refuse_blocked();

create or replace function public.has_perk(perk text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.blocked_users where user_id = auth.uid()) and exists (
    select 1 from public.subscriptions s join public.plans p on p.id = s.plan_id
    where s.user_id = auth.uid() and s.status = 'active' and s.current_period_end > now() and p.perks ? perk
  );
$$;

create or replace function public.admin_block(target_email text, p_block boolean, p_reason text default '')
returns void language plpgsql security definer set search_path = public, auth as $$
declare uid uuid; why text := btrim(left(regexp_replace(coalesce(p_reason, ''), '[<>[:cntrl:]]', '', 'g'), 200));
begin
  perform public.admin_guard();
  select id into uid from auth.users where lower(email) = lower(trim(target_email));
  if uid is null then raise exception 'Aucun compte avec cet e-mail'; end if;
  if p_block is null then raise exception 'Action inconnue'; end if;
  if p_block then
    if exists (select 1 from public.admins where user_id = uid) then raise exception 'Un compte administrateur ne peut pas être bloqué'; end if;
    delete from public.scores where user_id = uid;                       -- disparaît du classement
    insert into public.blocked_users (user_id, reason) values (uid, why)
      on conflict (user_id) do update set reason = excluded.reason;
    update auth.users set banned_until = now() + interval '100 years' where id = uid;   -- connexion refusée
    delete from auth.sessions where user_id = uid;                       -- sessions ouvertes fermées
  else
    delete from public.blocked_users where user_id = uid;
    update auth.users set banned_until = null where id = uid;
  end if;
  insert into public.admin_log (admin_id, action, target, details)
    values (auth.uid(), case when p_block then 'block' else 'unblock' end, lower(trim(target_email)), jsonb_build_object('reason', why));
end $$;
revoke all on function public.admin_block(text, boolean, text) from public, anon;
grant execute on function public.admin_block(text, boolean, text) to authenticated;

-- 2. La liste des comptes indique qui est bloqué
drop function if exists public.admin_users(text, int);
create function public.admin_users(q text default '', lim int default 100)
returns table (email text, created_at timestamptz, last_sign_in_at timestamptz, display_name text, country text,
               plan_id text, status text, period_end timestamptz, provider text, blocked boolean, block_reason text)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  return query
    select u.email::text, u.created_at, u.last_sign_in_at, p.display_name, p.country,
           s.plan_id, s.status, s.current_period_end, s.provider, b.user_id is not null, b.reason
    from auth.users u
    left join public.profiles p on p.id = u.id
    left join public.subscriptions s on s.user_id = u.id
    left join public.blocked_users b on b.user_id = u.id
    where coalesce(q, '') = '' or u.email ilike '%' || q || '%' or p.display_name ilike '%' || q || '%'
    order by u.created_at desc
    limit least(greatest(coalesce(lim, 100), 1), 500);
end $$;
revoke all on function public.admin_users(text, int) from public, anon;
grant execute on function public.admin_users(text, int) to authenticated;

-- 3. État de l'app, lu par tout le monde au démarrage
create or replace function public.get_app_status()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('notice', '', 'maintenance', false, 'signups', true)
      || coalesce((select value from public.app_config where key = 'app'), '{}'::jsonb)
      || jsonb_build_object('blocked', exists (select 1 from public.blocked_users where user_id = auth.uid()));
$$;
revoke all on function public.get_app_status() from public;
grant execute on function public.get_app_status() to anon, authenticated;

create or replace function public.admin_set_app(p_notice text, p_maintenance boolean, p_signups boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  perform public.admin_guard();
  v := jsonb_build_object(
    'notice', btrim(left(regexp_replace(coalesce(p_notice, ''), '[<>[:cntrl:]]', ' ', 'g'), 280)),
    'maintenance', coalesce(p_maintenance, false), 'signups', coalesce(p_signups, true));
  insert into public.app_config (key, value, updated_at) values ('app', v, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into public.admin_log (admin_id, action, details) values (auth.uid(), 'set_app', v);
end $$;
revoke all on function public.admin_set_app(text, boolean, boolean) from public, anon;
grant execute on function public.admin_set_app(text, boolean, boolean) to authenticated;

-- 4. Inscriptions fermées : aucun nouveau compte, les comptes existants continuent
create or replace function public.guard_signup()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if coalesce((select (value->>'signups')::boolean from public.app_config where key = 'app'), true) is false then
    raise exception 'Inscriptions fermées';
  end if;
  return new;
end $$;
revoke all on function public.guard_signup() from public, anon, authenticated;
drop trigger if exists on_auth_user_guard on auth.users;
create trigger on_auth_user_guard before insert on auth.users for each row execute function public.guard_signup();
