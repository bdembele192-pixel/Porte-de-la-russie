-- Classement des utilisateurs, activité quotidienne et séries pour le tableau de bord admin.
-- Les scores sont envoyés par l'appli (progression locale) : le serveur borne les valeurs
-- pour limiter la triche, mais ne peut pas tout vérifier (l'appli tourne chez l'utilisateur).

create table if not exists public.scores (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  pseudo     text not null check (char_length(pseudo) between 2 and 24),
  visible    boolean not null default true,
  level      int not null default 1 check (level between 1 and 50),
  xp         int not null default 0 check (xp >= 0),
  week_id    text not null,
  xp_week    int not null default 0 check (xp_week >= 0),
  perf       numeric(10, 4) not null default 0,       -- rendement total du portefeuille virtuel (0,12 = +12 %)
  perf_week  numeric(10, 4) not null default 0,
  trades     int not null default 0 check (trades >= 0),
  updated_at timestamptz not null default now()
);
create index if not exists scores_xp on public.scores (xp desc) where visible;
create index if not exists scores_week on public.scores (week_id, xp_week desc) where visible;
alter table public.scores enable row level security;
revoke all on public.scores from anon, authenticated;

-- Une ligne par utilisateur et par jour d'activité (pour les courbes « utilisateurs actifs »)
create table if not exists public.activity (
  user_id uuid not null references auth.users (id) on delete cascade,
  day     date not null,
  primary key (user_id, day)
);
alter table public.activity enable row level security;
revoke all on public.activity from anon, authenticated;

create or replace function public.week_id() returns text language sql stable set search_path = public as
$$ select to_char(now() at time zone 'utc', 'IYYY-"W"IW') $$;
revoke all on function public.week_id() from public, anon, authenticated;

-- Envoi de son score (compte connecté seulement)
create or replace function public.submit_score(p_pseudo text, p_visible boolean, p_level int, p_xp int,
  p_xp_week int, p_perf numeric, p_perf_week numeric, p_trades int)
returns void language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  old public.scores;
  hours numeric;
  ps text;
begin
  if uid is null then raise exception 'Connexion requise' using errcode = '42501'; end if;
  select * into old from public.scores where user_id = uid;
  -- Garde-fous : au premier envoi au plus 60 000 XP (progression déjà faite), ensuite au plus 4 000 XP par heure écoulée
  hours := greatest(1, extract(epoch from (now() - coalesce(old.updated_at, now() - interval '1 hour'))) / 3600);
  p_xp := greatest(0, least(coalesce(p_xp, 0), coalesce(old.xp, 56000) + (4000 * hours)::int, 5000000));
  p_xp_week := greatest(0, least(coalesce(p_xp_week, 0), p_xp, 200000));
  p_perf := greatest(-1, least(coalesce(p_perf, 0), 50));
  p_perf_week := greatest(-1, least(coalesce(p_perf_week, 0), 50));
  p_level := greatest(1, least(coalesce(p_level, 1), 50));
  p_trades := greatest(0, least(coalesce(p_trades, 0), 1000000));
  ps := regexp_replace(coalesce(p_pseudo, ''), '[[:cntrl:]<>]', '', 'g');
  ps := btrim(left(ps, 24));
  if char_length(ps) < 2 then ps := 'Trader ' || upper(left(replace(uid::text, '-', ''), 4)); end if;
  insert into public.scores as s (user_id, pseudo, visible, level, xp, week_id, xp_week, perf, perf_week, trades, updated_at)
  values (uid, ps, coalesce(p_visible, true), p_level, p_xp, public.week_id(), p_xp_week, p_perf, p_perf_week, p_trades, now())
  on conflict (user_id) do update set pseudo = excluded.pseudo, visible = excluded.visible, level = excluded.level,
    xp = excluded.xp, week_id = excluded.week_id, xp_week = excluded.xp_week, perf = excluded.perf,
    perf_week = excluded.perf_week, trades = excluded.trades, updated_at = now();
  insert into public.activity (user_id, day) values (uid, (now() at time zone 'utc')::date) on conflict do nothing;
end $$;
revoke all on function public.submit_score(text, boolean, int, int, int, numeric, numeric, int) from public, anon;
grant execute on function public.submit_score(text, boolean, int, int, int, numeric, numeric, int) to authenticated;

-- Classement : kind = 'xp' ou 'perf', period = 'week' ou 'all'. Renvoie le haut du classement
-- et, en plus, la ligne de l'utilisateur connecté s'il est plus bas. Aucun identifiant n'est exposé.
create or replace function public.leaderboard(kind text default 'xp', period text default 'week', lim int default 50)
returns table (rank int, pseudo text, value numeric, level int, trades int, is_me boolean, total int)
language sql stable security definer set search_path = public as $$
  with base as (
    select s.*, case
      when kind = 'perf' and period = 'week' then s.perf_week
      when kind = 'perf' then s.perf
      when period = 'week' then s.xp_week::numeric
      else s.xp::numeric end as v
    from public.scores s
    where s.visible
      and (period <> 'week' or s.week_id = public.week_id())
      and (kind <> 'perf' or s.trades >= 3)          -- au moins 3 trades pour entrer dans le classement des performances
  ), ranked as (
    select (row_number() over (order by v desc, updated_at asc))::int as rk, b.*, count(*) over ()::int as n from base b
  )
  select rk, r.pseudo, r.v, r.level, r.trades, r.user_id = auth.uid(), n
  from ranked r
  where rk <= least(greatest(coalesce(lim, 50), 1), 100) or r.user_id = auth.uid()
  order by rk;
$$;
revoke all on function public.leaderboard(text, text, int) from public;
grant execute on function public.leaderboard(text, text, int) to anon, authenticated;

-- Séries quotidiennes pour le tableau de bord admin
create or replace function public.admin_series(days int default 30)
returns table (day date, signups int, active int, paid numeric, payments int)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  days := least(greatest(coalesce(days, 30), 7), 365);
  return query
  with d as (select generate_series((now() at time zone 'utc')::date - (days - 1), (now() at time zone 'utc')::date, interval '1 day')::date as day)
  select d.day,
    (select count(*)::int from auth.users u where (u.created_at at time zone 'utc')::date = d.day),
    (select count(*)::int from public.activity a where a.day = d.day),
    coalesce((select sum(p.amount) from public.payments p where p.status = 'paid' and p.provider <> 'test' and p.currency = 'XOF' and (p.paid_at at time zone 'utc')::date = d.day), 0),
    (select count(*)::int from public.payments p where p.status = 'paid' and p.provider <> 'test' and (p.paid_at at time zone 'utc')::date = d.day)
  from d order by d.day;
end $$;
revoke all on function public.admin_series(int) from public, anon;
grant execute on function public.admin_series(int) to authenticated;

-- Le compte supprimé emporte ses scores et son activité (clé étrangère en cascade).
