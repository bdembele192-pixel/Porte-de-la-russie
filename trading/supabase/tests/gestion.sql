-- Gestion de l'app : blocage, inscriptions, annonce, maintenance (base jetable, après toutes les migrations)
\set ON_ERROR_STOP on
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'chef@test.ml'), ('aaaaaaaa-0000-0000-0000-000000000002', 'client@test.ml');
insert into public.admins (user_id) values ('aaaaaaaa-0000-0000-0000-000000000001');
insert into auth.sessions (user_id) values ('aaaaaaaa-0000-0000-0000-000000000002');
create or replace function pg_temp.must_fail(sql text, why text) returns void language plpgsql as $$
begin
  begin execute sql; exception when others then return; end;
  raise exception 'NON BLOQUÉ : %', why;
end $$;

-- Un client ne peut rien administrer
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000002';
select pg_temp.must_fail($q$select public.admin_block('chef@test.ml', true, '')$q$, 'client bloque un compte');
select pg_temp.must_fail($q$select public.admin_set_app('x', true, false)$q$, 'client change l''app');
select pg_temp.must_fail($q$select * from public.admin_users()$q$, 'client liste les comptes');
select pg_temp.must_fail($q$select * from public.blocked_users$q$, 'client lit les blocages');
insert into public.progress values ('aaaaaaaa-0000-0000-0000-000000000002', '{"xp":1}');
do $$ begin assert public.has_perk('pro'); assert not (public.get_app_status()->>'blocked')::boolean; end $$;

-- L'admin bloque
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.must_fail($q$select public.admin_block('chef@test.ml', true, '')$q$, 'admin bloqué');
select public.admin_block('Client@test.ml', true, 'fraude <b>');
do $$ begin
  assert (select blocked and block_reason = 'fraude b' from public.admin_users('client@'));
end $$;
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000002';
do $$ begin
  assert not public.has_perk('pro'), 'bloqué mais Pro';
  assert (public.get_app_status()->>'blocked')::boolean;
  assert (select count(*) from public.progress) = 0, 'bloqué lit sa progression';
end $$;
select pg_temp.must_fail($q$insert into public.real_orders (user_id,symbol,side,type) values ('aaaaaaaa-0000-0000-0000-000000000002','BTCUSDT','BUY','MARKET')$q$, 'bloqué écrit');
select pg_temp.must_fail($q$select public.request_om_payment('pro-1m','MP123456.1234','+22370000000')$q$, 'bloqué paie');
select pg_temp.must_fail($q$select public.submit_score('x', true, 1, 1, 1, 0, 0, 1)$q$, 'bloqué au classement');
reset role;
do $$ begin
  assert (select banned_until > now() from auth.users where email = 'client@test.ml');
  assert (select count(*) from auth.sessions) = 0;
end $$;

-- Déblocage : tout revient
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
select public.admin_block('client@test.ml', false);
select public.admin_set_app('Mise à jour ce soir', true, false);
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000002';
do $$ begin assert public.has_perk('pro'); assert (select count(*) from public.progress) = 1; end $$;
reset role;
set role anon;
do $$ begin
  assert public.get_app_status()->>'notice' = 'Mise à jour ce soir';
  assert (public.get_app_status()->>'maintenance')::boolean;
end $$;
reset role;
select pg_temp.must_fail($q$insert into auth.users (email) values ('nouveau@test.ml')$q$, 'inscription malgré la fermeture');
update public.app_config set value = value || '{"signups": true}' where key = 'app';
insert into auth.users (email) values ('nouveau@test.ml');
do $$ begin assert (select count(*) from public.admin_log where action in ('block', 'unblock', 'set_app')) = 3; end $$;
\echo OK : la gestion tient

-- Fiche d'un compte et choses à traiter : réservées à l'admin
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000002';
select pg_temp.must_fail($q$select public.admin_user('chef@test.ml')$q$, 'client lit une fiche');
select pg_temp.must_fail($q$select public.admin_todo()$q$, 'client lit les choses à traiter');
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.must_fail($q$select public.admin_user('inconnu@test.ml')$q$, 'fiche d''un compte inconnu');
do $$ declare r jsonb := public.admin_user('Client@test.ml'); begin
  assert r->>'email' = 'client@test.ml' and not (r->>'blocked')::boolean, 'fiche';
  assert jsonb_array_length(r->'log') = 2, 'journal de la fiche';
  assert (public.admin_todo()->>'blocked')::int = 0, 'à traiter';
end $$;
reset role;
set role anon;
select pg_temp.must_fail($q$select public.admin_user('client@test.ml')$q$, 'visiteur lit une fiche');
reset role;
