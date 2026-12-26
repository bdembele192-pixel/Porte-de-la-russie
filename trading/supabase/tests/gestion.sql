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

-- Publicités des partenaires : gérées par l'admin, vues par tous sans prix ni chiffres
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000002';
select pg_temp.must_fail($q$select public.admin_ads()$q$, 'client lit la régie');
select pg_temp.must_fail($q$select public.admin_save_ad(null, 'Pirate', 'Clique ici', '', 'Voir', 'https://pirate.test.ml', '', 'home', null, now() + interval '1 day', true, 0)$q$, 'client crée une publicité');
select pg_temp.must_fail($q$select * from public.ads$q$, 'client lit la table des publicités');
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
select pg_temp.must_fail($q$select public.admin_save_ad(null, 'Banque', 'Un titre', '', 'Voir', 'javascript:alert(1)', '', 'home', null, now() + interval '1 day', true, 0)$q$, 'lien dangereux');
select pg_temp.must_fail($q$select public.admin_save_ad(null, 'Banque', 'Un titre', '', 'Voir', 'https://a.ml/"onclick=x', '', 'home', null, now() + interval '1 day', true, 0)$q$, 'lien avec guillemet');
select pg_temp.must_fail($q$select public.admin_save_ad(null, 'Banque', 'Un titre', '', 'Voir', 'https://a.ml', 'data:text/html;base64,AAAA', 'home', null, now() + interval '1 day', true, 0)$q$, 'image dangereuse');
select pg_temp.must_fail($q$select public.admin_save_ad(null, 'Banque', 'Un titre', '', 'Voir', 'https://a.ml', '', 'home', now(), now() - interval '1 day', true, 0)$q$, 'fin avant le début');
create temp table pub as select public.admin_save_ad(null, 'Banque Test', 'Ouvre ton compte', 'Sans frais', 'Voir', 'https://banque.test.ml/offre?x=1', 'data:image/png;base64,AAAA', 'home', null, now() + interval '30 days', true, 50000) as id;
select public.admin_save_ad(null, 'Plus tard', 'Pas encore visible', '', 'Voir', 'https://a.ml', '', 'home', now() + interval '1 day', now() + interval '2 days', true, 0);
grant select on pub to anon;
reset role;
set role anon;
do $$ declare a jsonb := public.get_ads(); i uuid := (select id from pub); begin
  assert jsonb_array_length(a) = 1 and a->0->>'sponsor' = 'Banque Test' and not (a->0 ? 'price'), 'publicité visible sans son prix';
  perform public.track_ad(i); perform public.track_ad(i); perform public.track_ad(i, true); perform public.track_ad(gen_random_uuid());
end $$;
select pg_temp.must_fail($q$select public.admin_ads()$q$, 'visiteur lit la régie');
reset role;
set role authenticated;
set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
do $$ declare i uuid := (select id from pub); r jsonb; begin
  perform public.admin_save_ad(i, 'Banque Test', 'Ouvre ton compte', '', 'Voir', 'https://banque.test.ml', '', 'course', null, now() + interval '30 days', false, 50000);
  select x into r from jsonb_array_elements(public.admin_ads()) x where x->>'id' = i::text;
  assert (r->>'views')::int = 2 and (r->>'clicks')::int = 1 and r->>'image' is not null and r->>'place' = 'course', 'chiffres et image gardés';
  assert public.get_ads() = '[]'::jsonb, 'publicité en pause cachée';
  perform public.admin_delete_ad(i);
end $$;
reset role;
do $$ begin assert (select count(*) from public.ads) = 1 and (select count(*) from public.ad_stats) = 0; end $$;
\echo OK : la publicité tient
