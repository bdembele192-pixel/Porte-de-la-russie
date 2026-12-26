-- Emplacement « Publicité » vendu à des entreprises partenaires (décembre 2026).
-- Tout passe par des fonctions : les tables sont fermées aux clients. Les vues et les clics sont de simples
-- totaux par jour, sans identifiant, sans cookie et sans lien avec un compte.
create table if not exists public.ads (
  id         uuid primary key default gen_random_uuid(),
  sponsor    text not null check (char_length(sponsor) between 2 and 60),
  title      text not null check (char_length(title) between 3 and 70),
  body       text not null default '' check (char_length(body) <= 160),
  cta        text not null default 'En savoir plus' check (char_length(cta) between 2 and 24),
  url        text not null check (char_length(url) <= 500 and url ~* '^https://[a-z0-9.-]+\.[a-z]{2,}([/?#][^\s"<>]*)?$'),
  image      text check (image is null or (char_length(image) <= 300000 and image ~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$')),
  place      text not null default 'home' check (place in ('home', 'course')),
  starts     timestamptz not null default now(),
  ends       timestamptz not null,
  active     boolean not null default true,
  price      integer not null default 0 check (price between 0 and 100000000),
  created_at timestamptz not null default now(),
  check (ends > starts and ends < starts + interval '400 days')
);
create table if not exists public.ad_stats (
  ad_id  uuid not null references public.ads (id) on delete cascade,
  day    date not null default current_date,
  views  integer not null default 0,
  clicks integer not null default 0,
  primary key (ad_id, day)
);
alter table public.ads enable row level security;
alter table public.ad_stats enable row level security;
revoke all on public.ads, public.ad_stats from anon, authenticated;

-- Annonces en cours : seulement ce qui s'affiche (ni prix, ni chiffres)
create or replace function public.get_ads()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'sponsor', sponsor, 'title', title, 'body', body, 'cta', cta, 'url', url, 'image', image, 'place', place)), '[]'::jsonb)
  from (select * from public.ads where active and now() >= starts and now() < ends order by created_at limit 10) a;
$$;

create or replace function public.track_ad(p_id uuid, p_click boolean default false)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.ads where id = p_id and active and now() >= starts and now() < ends) then return; end if;
  insert into public.ad_stats as s (ad_id, day, views, clicks)
  values (p_id, current_date, case when p_click then 0 else 1 end, case when p_click then 1 else 0 end)
  on conflict (ad_id, day) do update set
    views = least(s.views + excluded.views, 100000000), clicks = least(s.clicks + excluded.clicks, 100000000);
end $$;

create or replace function public.admin_ads()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  perform public.admin_guard();
  return coalesce((select jsonb_agg(to_jsonb(a) || jsonb_build_object(
      'views', coalesce((select sum(views) from public.ad_stats where ad_id = a.id), 0),
      'clicks', coalesce((select sum(clicks) from public.ad_stats where ad_id = a.id), 0),
      'days', coalesce((select jsonb_agg(jsonb_build_object('day', day, 'views', views, 'clicks', clicks) order by day) from public.ad_stats where ad_id = a.id), '[]'::jsonb)
    ) order by a.ends desc) from public.ads a), '[]'::jsonb);
end $$;

-- Crée (p_id vide) ou modifie une publicité. p_image vide = garder l'image ; '-' = la retirer.
create or replace function public.admin_save_ad(p_id uuid, p_sponsor text, p_title text, p_body text, p_cta text, p_url text, p_image text, p_place text, p_starts timestamptz, p_ends timestamptz, p_active boolean, p_price integer)
returns uuid language plpgsql security definer set search_path = public as $$
declare v uuid := p_id; img text := nullif(nullif(p_image, ''), '-');
begin
  perform public.admin_guard();
  if p_ends is null then raise exception 'Choisis une date de fin'; end if;
  if v is null then
    insert into public.ads (sponsor, title, body, cta, url, image, place, starts, ends, active, price)
    values (trim(p_sponsor), trim(p_title), trim(coalesce(p_body, '')), trim(p_cta), trim(p_url), img, p_place, coalesce(p_starts, now()), p_ends, coalesce(p_active, true), coalesce(p_price, 0))
    returning id into v;
  else
    update public.ads set sponsor = trim(p_sponsor), title = trim(p_title), body = trim(coalesce(p_body, '')), cta = trim(p_cta), url = trim(p_url),
      image = case when p_image = '-' then null else coalesce(img, image) end, place = p_place, starts = coalesce(p_starts, starts), ends = p_ends,
      active = coalesce(p_active, active), price = coalesce(p_price, price) where id = v;
    if not found then raise exception 'Publicité introuvable'; end if;
  end if;
  insert into public.admin_log (admin_id, action, target, details)
  values (auth.uid(), 'save_ad', trim(p_sponsor), jsonb_build_object('reason', trim(p_title), 'active', coalesce(p_active, true)));
  return v;
exception when check_violation then raise exception 'Une information n''est pas valable : vérifie le lien (https://), les textes et les dates';
end $$;

create or replace function public.admin_delete_ad(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare s text;
begin
  perform public.admin_guard();
  delete from public.ads where id = p_id returning sponsor into s;
  if s is null then raise exception 'Publicité introuvable'; end if;
  insert into public.admin_log (admin_id, action, target) values (auth.uid(), 'delete_ad', s);
end $$;

revoke all on function public.get_ads(), public.track_ad(uuid, boolean) from public;
grant execute on function public.get_ads(), public.track_ad(uuid, boolean) to anon, authenticated;
revoke all on function public.admin_ads(), public.admin_delete_ad(uuid),
  public.admin_save_ad(uuid, text, text, text, text, text, text, text, timestamptz, timestamptz, boolean, integer) from public, anon;
grant execute on function public.admin_ads(), public.admin_delete_ad(uuid),
  public.admin_save_ad(uuid, text, text, text, text, text, text, text, timestamptz, timestamptz, boolean, integer) to authenticated;
