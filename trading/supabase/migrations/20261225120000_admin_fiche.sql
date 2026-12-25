-- Espace administrateur : choses à traiter et fiche d'un compte (décembre 2026).
-- Lecture seule, réservée aux comptes de public.admins.

create or replace function public.admin_todo()
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  return jsonb_build_object(
    'om_pending', (select count(*) from public.payments where provider = 'orange_money' and status = 'pending'),
    'om_oldest', (select min(created_at) from public.payments where provider = 'orange_money' and status = 'pending'),
    'blocked', (select count(*) from public.blocked_users),
    'expiring', coalesce((select jsonb_agg(jsonb_build_object('email', e.email, 'plan', e.plan_id, 'end', e.fin) order by e.fin) from (
        select u.email, s.plan_id, s.current_period_end as fin from public.subscriptions s join auth.users u on u.id = s.user_id
        where s.status = 'active' and s.plan_id not in ('gratuit', 'pro-1j') and s.current_period_end between now() and now() + interval '3 days'
        order by s.current_period_end limit 20) e), '[]'::jsonb));
end $$;

create or replace function public.admin_user(target_email text)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
declare uid uuid; r jsonb;
begin
  perform public.admin_guard();
  select id into uid from auth.users where lower(email) = lower(trim(target_email));
  if uid is null then raise exception 'Aucun compte avec cet e-mail'; end if;
  select jsonb_build_object(
    'email', u.email, 'created_at', u.created_at, 'last_sign_in_at', u.last_sign_in_at, 'confirmed', u.email_confirmed_at is not null,
    'admin', exists (select 1 from public.admins where user_id = uid),
    'display_name', p.display_name, 'country', p.country,
    'plan_id', s.plan_id, 'status', s.status, 'period_end', s.current_period_end, 'provider', s.provider,
    'blocked', b.user_id is not null, 'block_reason', b.reason,
    'level', c.level, 'xp', c.xp, 'trades', c.trades,
    'days_30', (select count(*) from public.activity a where a.user_id = uid and a.day > current_date - 30),
    'paid', coalesce((select sum(amount) from public.payments where user_id = uid and status = 'paid' and provider <> 'test' and currency = 'XOF'), 0),
    'payments', coalesce((select jsonb_agg(to_jsonb(x)) from (select created_at, plan_id, provider, amount, currency, status from public.payments
        where user_id = uid order by created_at desc limit 10) x), '[]'::jsonb),
    'log', coalesce((select jsonb_agg(to_jsonb(y)) from (select at, action, details from public.admin_log
        where target = lower(u.email) order by at desc limit 10) y), '[]'::jsonb)
  ) into r
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.subscriptions s on s.user_id = u.id
  left join public.blocked_users b on b.user_id = u.id
  left join public.scores c on c.user_id = u.id
  where u.id = uid;
  return r;
end $$;

revoke all on function public.admin_todo(), public.admin_user(text) from public, anon;
grant execute on function public.admin_todo(), public.admin_user(text) to authenticated;

-- Ancien nom de l'app dans la description des offres
update public.plans set description = replace(description, 'Mèche', 'QUANTORA'), features = replace(features::text, 'Mèche', 'QUANTORA')::jsonb
  where description like '%Mèche%' or features::text like '%Mèche%';
