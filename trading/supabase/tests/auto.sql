-- Automatisations : à lancer après gestion.sql ou seul, sur une base de test avec toutes les migrations
\set ON_ERROR_STOP on
create or replace function pg_temp.must_fail(q text, w text) returns void language plpgsql as $$
begin begin execute q; exception when others then return; end; raise exception 'aurait dû échouer : %', w; end $$;
insert into auth.users (id, email, created_at) values ('cccccccc-0000-0000-0000-000000000001', 'chef2@test.ml', now() - interval '40 days'),
  ('cccccccc-0000-0000-0000-000000000002', 'fini@test.ml', now() - interval '30 days'), ('cccccccc-0000-0000-0000-000000000003', 'refus@test.ml', now() - interval '10 days');
insert into public.admins (user_id) values ('cccccccc-0000-0000-0000-000000000001');
insert into public.subscriptions (user_id, plan_id, status, current_period_end, provider) values ('cccccccc-0000-0000-0000-000000000002', 'pro-7j', 'active', now() - interval '2 days', 'orange_money')
  on conflict (user_id) do update set plan_id = excluded.plan_id, status = 'active', current_period_end = excluded.current_period_end, provider = excluded.provider;
insert into public.payments (user_id, plan_id, provider, amount, currency, status, provider_ref, created_at, paid_at) values
  ('cccccccc-0000-0000-0000-000000000002', 'pro-7j', 'orange_money', 1000, 'XOF', 'paid', 'AT-1', now() - interval '20 days', now() - interval '20 days'),
  ('cccccccc-0000-0000-0000-000000000002', 'pro-7j', 'orange_money', 1000, 'XOF', 'paid', 'AT-2', now() - interval '1 minute', now()),
  ('cccccccc-0000-0000-0000-000000000003', 'pro-1j', 'orange_money', 300, 'XOF', 'failed', 'AT-3', now() - interval '3 days', null),
  ('cccccccc-0000-0000-0000-000000000003', 'pro-1j', 'orange_money', 300, 'XOF', 'failed', 'AT-4', now() - interval '2 days', null),
  ('cccccccc-0000-0000-0000-000000000003', 'pro-1m', 'orange_money', 3000, 'XOF', 'pending', 'AT-5', now() - interval '9 days', null);
set role anon;
select pg_temp.must_fail('select public.admin_insights()', 'visiteur : résumé');
select pg_temp.must_fail('select public.run_automations()', 'visiteur : automatisations');
reset role; set role authenticated; set request.jwt.claim.sub = 'cccccccc-0000-0000-0000-000000000003';
select pg_temp.must_fail('select public.admin_insights()', 'client : résumé');
select pg_temp.must_fail('select public.admin_run_auto()', 'client : lancer');
select pg_temp.must_fail('select public.run_automations()', 'client : lancer directement');
select pg_temp.must_fail('select public.admin_set_auto(1,1,1)', 'client : réglages');
select pg_temp.must_fail('select public.admin_reports(5)', 'client : rapports');
select pg_temp.must_fail('select public.admin_get_app()', 'client : réglages app');
select pg_temp.must_fail('select * from public.daily_reports', 'client : table des rapports');
set request.jwt.claim.sub = 'cccccccc-0000-0000-0000-000000000001';
do $$ declare r jsonb := public.admin_insights(); begin
  assert (r->>'renewed')::int >= 1 and (r->>'converted')::int >= 1, 'taux ' || r;
  assert r->'lapsed' @> '[{"email":"fini@test.ml"}]', 'à relancer';
  assert r->'watch' @> '[{"email":"refus@test.ml","refused":2}]', 'à surveiller';
  assert (public.admin_run_auto()->>'refused')::int = 0, 'désactivé par défaut';
end $$;
select pg_temp.must_fail('select public.admin_set_auto(-1,0,0)', 'valeur négative');
select public.admin_set_auto(7, 2, 1);
do $$ begin
  assert (public.admin_run_auto()->>'refused')::int = 1, 'demande ancienne refusée';
  assert (public.admin_run_auto()->>'refused')::int = 0, 'une seule fois';
  assert jsonb_array_length(public.admin_reports(5)) = 1, 'un rapport par jour';
  -- le refus automatique ne compte pas comme une fraude
  assert public.admin_insights()->'watch' @> '[{"email":"refus@test.ml","refused":2}]', 'refus auto exclu';
end $$;
set request.jwt.claim.sub = 'cccccccc-0000-0000-0000-000000000003';
select pg_temp.must_fail($q$select * from public.request_om_payment('pro-1j','AT-NEW-6','+22370000000')$q$, 'trop de refus');
reset role;
insert into auth.users (email) values ('un@test.ml') on conflict do nothing;
\echo inscription limitée
select pg_temp.must_fail($q$insert into auth.users (email) values ('deux@test.ml')$q$, 'limite par heure');
set role authenticated; set request.jwt.claim.sub = 'cccccccc-0000-0000-0000-000000000001';
select public.admin_set_auto(0, 0, 0);
select pg_temp.must_fail($q$select public.admin_set_app('x', false, true, null, now() - interval '1 hour')$q$, 'fin passée');
select public.admin_set_app('Demain', true, true, now() + interval '1 day', null, now() + interval '1 day', now() + interval '2 days');
do $$ declare s jsonb := public.get_app_status(); begin
  assert s->>'notice' = '' and not (s->>'maintenance')::boolean and not s ? 'maint_from', 'pas encore ' || s;
  assert public.admin_get_app()->>'notice' = 'Demain', 'brut pour l''admin';
end $$;
select public.admin_set_app(p_notice => 'Tout de suite', p_maintenance => true, p_signups => true);
do $$ declare s jsonb := public.get_app_status(); begin assert s->>'notice' = 'Tout de suite' and (s->>'maintenance')::boolean, 'sans date ' || s; end $$;
select public.admin_set_app('', false, true);
reset role;
\echo automatisations : tout est bon
