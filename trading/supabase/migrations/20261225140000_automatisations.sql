-- Automatisations et résumé de l'espace administrateur (décembre 2026).
-- Tout ce qui agit sur un client est désactivé au départ (valeur 0) : l'administrateur l'active lui-même.

create table if not exists public.daily_reports (
  day  date primary key,
  data jsonb not null,
  at   timestamptz not null default now()
);
alter table public.daily_reports enable row level security;
revoke all on public.daily_reports from anon, authenticated;

-- 1. Réglages : om_days = refuser les demandes Orange Money sans décision après n jours ;
--    om_refus = plus de nouvelle demande après n refus en 30 jours ; signup_h = inscriptions maximum par heure
create or replace function public.auto_value(k text)
returns int language sql stable security definer set search_path = public as $$
  select coalesce((select (value->>k)::int from public.app_config where key = 'auto'), 0);
$$;

create or replace function public.admin_set_auto(p_om_days int, p_om_refus int, p_signup_h int)
returns void language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  perform public.admin_guard();
  if coalesce(p_om_days, 0) not between 0 and 60 or coalesce(p_om_refus, 0) not between 0 and 20 or coalesce(p_signup_h, 0) not between 0 and 10000 then
    raise exception 'Valeur hors limites';
  end if;
  v := jsonb_build_object('om_days', coalesce(p_om_days, 0), 'om_refus', coalesce(p_om_refus, 0), 'signup_h', coalesce(p_signup_h, 0));
  insert into public.app_config (key, value, updated_at) values ('auto', v, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into public.admin_log (admin_id, action, details) values (auth.uid(), 'set_auto', v);
end $$;

-- 2. Passage automatique (toutes les heures) : demandes trop anciennes, puis rapport de la veille
create or replace function public.run_automations()
returns jsonb language plpgsql security definer set search_path = public, auth as $$
declare n int := 0; d int := public.auto_value('om_days'); hier date := (now() at time zone 'utc')::date - 1; r jsonb;
begin
  if d > 0 then
    with x as (
      update public.payments set status = 'failed', details = coalesce(details, '{}') || jsonb_build_object('auto', 'delai')
      where provider = 'orange_money' and status = 'pending' and created_at < now() - make_interval(days => d)
      returning id, provider_ref
    ), l as (
      insert into public.admin_log (action, target, details) select 'auto_om_expire', provider_ref, jsonb_build_object('payment', id) from x returning 1
    ) select count(*) into n from l;
  end if;
  insert into public.daily_reports (day, data) select hier, jsonb_build_object(
    'users', (select count(*) from auth.users),
    'signups', (select count(*) from auth.users where (created_at at time zone 'utc')::date = hier),
    'active', (select count(*) from public.activity where day = hier),
    'paid', (select coalesce(sum(amount), 0) from public.payments where status = 'paid' and provider <> 'test' and currency = 'XOF' and (paid_at at time zone 'utc')::date = hier),
    'payments', (select count(*) from public.payments where status = 'paid' and provider <> 'test' and (paid_at at time zone 'utc')::date = hier),
    'pro', (select count(*) from public.subscriptions where status = 'active' and current_period_end > now() and plan_id <> 'gratuit'),
    'views', (select coalesce(sum(s.n), 0) from public.page_stats s where s.day = hier))
  on conflict (day) do nothing;
  r := jsonb_build_object('at', now(), 'refused', n);
  insert into public.app_config (key, value, updated_at) values ('auto_run', r, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  return r;
end $$;

create or replace function public.admin_run_auto()
returns jsonb language plpgsql security definer set search_path = public as $$
begin perform public.admin_guard(); return public.run_automations(); end $$;

create or replace function public.admin_auto()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_guard();
  return jsonb_build_object('om_days', public.auto_value('om_days'), 'om_refus', public.auto_value('om_refus'), 'signup_h', public.auto_value('signup_h'),
    'run', (select value from public.app_config where key = 'auto_run'));
end $$;

create or replace function public.admin_reports(lim int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_guard();
  return coalesce((select jsonb_agg(x.data || jsonb_build_object('day', x.day) order by x.day desc)
    from (select * from public.daily_reports order by day desc limit least(greatest(coalesce(lim, 30), 1), 365)) x), '[]'::jsonb);
end $$;

-- 3. Résumé : comparaisons, taux, clients à relancer, comportements à surveiller
create or replace function public.admin_insights()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare r jsonb; mois timestamptz := date_trunc('month', now() at time zone 'utc') at time zone 'utc'; jour date := (now() at time zone 'utc')::date;
begin
  perform public.admin_guard();
  with pay as (select user_id, amount, paid_at, plan_id from public.payments where status = 'paid' and provider <> 'test' and currency = 'XOF' and amount > 0),
  cli as (select user_id, count(*) n, sum(amount) t from pay group by user_id),
  -- « Ancien » : assez de temps pour avoir fini l'essai de 3 jours
  anc as (select u.id from auth.users u where u.created_at < now() - interval '3 days' and not exists (select 1 from public.admins a where a.user_id = u.id))
  select jsonb_build_object(
    'today', jsonb_build_object('signups', (select count(*) from auth.users where (created_at at time zone 'utc')::date = jour),
      'active', (select count(*) from public.activity where day = jour), 'paid', (select coalesce(sum(amount), 0) from pay where (paid_at at time zone 'utc')::date = jour)),
    'yesterday', jsonb_build_object('signups', (select count(*) from auth.users where (created_at at time zone 'utc')::date = jour - 1),
      'active', (select count(*) from public.activity where day = jour - 1), 'paid', (select coalesce(sum(amount), 0) from pay where (paid_at at time zone 'utc')::date = jour - 1)),
    'month', (select coalesce(sum(amount), 0) from pay where paid_at >= mois),
    -- même nombre de jours du mois précédent, sans déborder sur le mois en cours
    'prev_month', (select coalesce(sum(amount), 0) from pay where paid_at >= mois - interval '1 month' and paid_at < least(mois, mois - interval '1 month' + (now() - mois))),
    'old_users', (select count(*) from anc),
    'converted', (select count(*) from anc join cli on cli.user_id = anc.id),
    'payers', (select count(*) from cli), 'renewed', (select count(*) from cli where n > 1),
    'avg_payer', (select coalesce(round(avg(t)), 0) from cli),
    'top_plan', (select plan_id from pay where paid_at > now() - interval '30 days' group by plan_id order by count(*) desc, plan_id limit 1),
    'lapsed', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select u.email, p.display_name as name, s.plan_id as plan, s.current_period_end as "end" from public.subscriptions s join auth.users u on u.id = s.user_id
        left join public.profiles p on p.id = u.id
        where s.status = 'active' and s.plan_id <> 'gratuit' and s.current_period_end between now() - interval '14 days' and now()
          and not exists (select 1 from public.blocked_users b where b.user_id = u.id) order by s.current_period_end desc limit 50) x), '[]'::jsonb),
    'quiet', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select u.email, p.display_name as name, s.plan_id as plan, s.current_period_end as "end" from public.subscriptions s join auth.users u on u.id = s.user_id
        left join public.profiles p on p.id = u.id
        where s.status = 'active' and s.plan_id not in ('gratuit', 'pro-essai') and s.current_period_end > now() and s.updated_at < now() - interval '7 days'
          and not exists (select 1 from public.activity a where a.user_id = u.id and a.day > jour - 7)
          and not exists (select 1 from public.blocked_users b where b.user_id = u.id) order by s.current_period_end limit 50) x), '[]'::jsonb),
    'watch', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select u.email, count(*) as refused from public.payments q join auth.users u on u.id = q.user_id
        where q.provider = 'orange_money' and q.status = 'failed' and q.details->>'auto' is null and q.created_at > now() - interval '30 days'
          and not exists (select 1 from public.blocked_users b where b.user_id = u.id)
        group by u.email having count(*) >= 2 order by 2 desc limit 20) x), '[]'::jsonb),
    'signups_1h', (select count(*) from auth.users where created_at > now() - interval '1 hour'),
    'run', (select value->>'at' from public.app_config where key = 'auto_run')
  ) into r;
  return r;
end $$;

-- 4. Annonce et maintenance programmées : début et fin facultatifs, appliqués à l'heure de lecture
create or replace function public.in_window(v jsonb, k text)
returns boolean language sql stable set search_path = public as $$
  select coalesce(now() >= (v->>(k || '_from'))::timestamptz, true) and coalesce(now() < (v->>(k || '_to'))::timestamptz, true);
$$;

create or replace function public.get_app_status()
returns jsonb language sql stable security definer set search_path = public as $$
  with a as (select coalesce((select value from public.app_config where key = 'app'), '{}'::jsonb) v)
  select jsonb_build_object(
    'notice', case when public.in_window(v, 'notice') then coalesce(v->>'notice', '') else '' end,
    'maintenance', coalesce((v->>'maintenance')::boolean, false) and public.in_window(v, 'maint'),
    'signups', coalesce((v->>'signups')::boolean, true),
    'blocked', exists (select 1 from public.blocked_users where user_id = auth.uid())) from a;
$$;

create or replace function public.admin_get_app()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_guard();
  return jsonb_build_object('notice', '', 'maintenance', false, 'signups', true) || coalesce((select value from public.app_config where key = 'app'), '{}'::jsonb);
end $$;

drop function if exists public.admin_set_app(text, boolean, boolean);
create or replace function public.admin_set_app(p_notice text, p_maintenance boolean, p_signups boolean,
  p_notice_from timestamptz default null, p_notice_to timestamptz default null, p_maint_from timestamptz default null, p_maint_to timestamptz default null)
returns void language plpgsql security definer set search_path = public as $$
declare v jsonb;
begin
  perform public.admin_guard();
  if p_notice_to <= coalesce(p_notice_from, now()) or p_maint_to <= coalesce(p_maint_from, now()) then raise exception 'La fin doit être après le début et dans le futur'; end if;
  v := jsonb_strip_nulls(jsonb_build_object(
    'notice', btrim(left(regexp_replace(coalesce(p_notice, ''), '[<>[:cntrl:]]', ' ', 'g'), 280)),
    'maintenance', coalesce(p_maintenance, false), 'signups', coalesce(p_signups, true),
    'notice_from', p_notice_from, 'notice_to', p_notice_to, 'maint_from', p_maint_from, 'maint_to', p_maint_to));
  insert into public.app_config (key, value, updated_at) values ('app', v, now())
    on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into public.admin_log (admin_id, action, details) values (auth.uid(), 'set_app', v);
end $$;

-- 5. Protections automatiques, seulement si l'administrateur a donné une limite
create or replace function public.guard_signup()
returns trigger language plpgsql security definer set search_path = public, auth as $$
declare m int := public.auto_value('signup_h');
begin
  if coalesce((select (value->>'signups')::boolean from public.app_config where key = 'app'), true) is false then
    raise exception 'Inscriptions fermées';
  end if;
  if m > 0 and (select count(*) from auth.users where created_at > now() - interval '1 hour') >= m then
    raise exception 'Inscriptions fermées';
  end if;
  return new;
end $$;

create or replace function public.guard_om_claims()
returns trigger language plpgsql security definer set search_path = public as $$
declare m int := public.auto_value('om_refus');
begin
  if m > 0 and new.provider = 'orange_money' and (select count(*) from public.payments
      where user_id = new.user_id and provider = 'orange_money' and status = 'failed' and details->>'auto' is null and created_at > now() - interval '30 days') >= m then
    raise exception 'Trop de demandes refusées : contacte l''assistance';
  end if;
  return new;
end $$;
drop trigger if exists payments_om_guard on public.payments;
create trigger payments_om_guard before insert on public.payments for each row execute function public.guard_om_claims();

revoke all on function public.auto_value(text), public.run_automations(), public.guard_signup(), public.guard_om_claims(), public.in_window(jsonb, text) from public, anon, authenticated;
revoke all on function public.admin_set_auto(int, int, int), public.admin_run_auto(), public.admin_auto(), public.admin_reports(int), public.admin_insights(), public.admin_get_app(),
  public.admin_set_app(text, boolean, boolean, timestamptz, timestamptz, timestamptz, timestamptz) from public, anon;
grant execute on function public.admin_set_auto(int, int, int), public.admin_run_auto(), public.admin_auto(), public.admin_reports(int), public.admin_insights(), public.admin_get_app(),
  public.admin_set_app(text, boolean, boolean, timestamptz, timestamptz, timestamptz, timestamptz) to authenticated;

-- 6. Horloge du serveur : toutes les heures, à la 7e minute (absente des tests locaux)
do $$ begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('quantora-auto', '7 * * * *', 'select public.run_automations()');
  end if;
end $$;
