-- Mesure d'audience anonyme : un simple compteur de pages ouvertes par jour, page, langue et type d'appareil.
-- Aucun cookie, aucun identifiant, aucune adresse IP, aucun lien avec un compte : impossible de suivre une personne.
create table if not exists public.page_stats (
  day    date not null default current_date,
  route  text not null,
  lang   text not null,
  device text not null,
  n      integer not null default 0,
  primary key (day, route, lang, device)
);
alter table public.page_stats enable row level security;
revoke all on public.page_stats from anon, authenticated;

create or replace function public.track_view(p_route text, p_lang text, p_device text)
returns void language plpgsql security definer set search_path = public as $$
declare r text := lower(left(coalesce(p_route, ''), 24));
begin
  if r !~ '^[a-z][a-z0-9-]{0,23}$' then return; end if;
  if p_lang not in ('fr', 'en', 'ru', 'zh') or p_device not in ('mobile', 'desktop') then return; end if;
  -- au plus 500 routes différentes par jour (protection contre le remplissage de la table)
  if (select count(*) from public.page_stats where day = current_date) >= 500
     and not exists (select 1 from public.page_stats where day = current_date and route = r and lang = p_lang and device = p_device) then return; end if;
  insert into public.page_stats as s (day, route, lang, device, n) values (current_date, r, p_lang, p_device, 1)
  on conflict (day, route, lang, device) do update set n = least(s.n + 1, 10000000);
end $$;
revoke all on function public.track_view(text, text, text) from public;
grant execute on function public.track_view(text, text, text) to anon, authenticated;

-- Lecture réservée à l'administrateur : totaux sur la période
create or replace function public.admin_audience(days int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d0 date := current_date - greatest(1, least(coalesce(days, 30), 365)) + 1; r jsonb;
begin
  perform public.admin_guard();
  select jsonb_build_object(
    'total', coalesce((select sum(n) from public.page_stats where day >= d0), 0),
    'by_day', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'n', t) order by day) from (select day, sum(n) t from public.page_stats where day >= d0 group by day) x), '[]'::jsonb),
    'by_route', coalesce((select jsonb_agg(jsonb_build_object('route', route, 'n', t) order by t desc) from (select route, sum(n) t from public.page_stats where day >= d0 group by route order by t desc limit 15) x), '[]'::jsonb),
    'by_lang', coalesce((select jsonb_object_agg(lang, t) from (select lang, sum(n) t from public.page_stats where day >= d0 group by lang) x), '{}'::jsonb),
    'by_device', coalesce((select jsonb_object_agg(device, t) from (select device, sum(n) t from public.page_stats where day >= d0 group by device) x), '{}'::jsonb)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_audience(int) from public, anon;
grant execute on function public.admin_audience(int) to authenticated;
