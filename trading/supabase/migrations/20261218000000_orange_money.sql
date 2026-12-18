-- Paiement du Pro par Orange Money (QR code), validé à la main par l'administrateur.
-- Le client paie avec le QR affiché, saisit l'identifiant de transaction reçu par SMS ;
-- la demande arrive dans l'espace Administration, qui l'accepte (le Pro s'active) ou la refuse.

-- 1. Les paiements acceptent le fournisseur « orange_money »
do $$
declare c text;
begin
  select conname into c from pg_constraint
   where conrelid = 'public.payments'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%provider%';
  if c is not null then execute format('alter table public.payments drop constraint %I', c); end if;
end $$;
alter table public.payments add constraint payments_provider_check
  check (provider in ('cinetpay', 'stripe', 'test', 'orange_money'));
-- Une transaction Orange Money ne peut être déclarée qu'une fois
create unique index if not exists payments_om_txn on public.payments (provider_ref) where provider = 'orange_money';

-- 2. Réglages publics du paiement (numéro, nom du bénéficiaire, image du QR)
create table if not exists public.app_config (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_config enable row level security;
revoke all on public.app_config from anon, authenticated;

create or replace function public.get_om()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select value from public.app_config where key = 'om'), '{}'::jsonb);
$$;
revoke all on function public.get_om() from public;
grant execute on function public.get_om() to anon, authenticated;

create or replace function public.admin_set_om(p_number text, p_name text, p_qr text)
returns void language plpgsql security definer set search_path = public as $$
declare num text := btrim(coalesce(p_number, '')); nm text := btrim(left(coalesce(p_name, ''), 60));
begin
  perform public.admin_guard();
  if num !~ '^\+?[0-9 ]{8,20}$' then raise exception 'Numéro invalide (chiffres, espaces et + seulement)'; end if;
  if p_qr is not null and p_qr <> '' and (p_qr !~ '^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$' or length(p_qr) > 600000) then
    raise exception 'Image du QR invalide (PNG, JPEG ou WebP, 450 Ko au plus)';
  end if;
  nm := regexp_replace(nm, '[<>[:cntrl:]]', '', 'g');
  insert into public.app_config (key, value, updated_at)
  values ('om', jsonb_build_object('number', num, 'name', nm,
          'qr', coalesce(nullif(p_qr, ''), (select value->>'qr' from public.app_config where key = 'om'))), now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
  insert into public.admin_log (admin_id, action, target, details) values (auth.uid(), 'set_om', num, jsonb_build_object('name', nm));
end $$;
revoke all on function public.admin_set_om(text, text, text) from public, anon;
grant execute on function public.admin_set_om(text, text, text) to authenticated;

-- 3. Le client déclare son paiement (le montant vient de la base, jamais du navigateur)
create or replace function public.request_om_payment(p_plan text, p_txn text, p_phone text)
returns table (id uuid, amount numeric, status text)
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); price numeric; txn text := upper(btrim(coalesce(p_txn, ''))); ph text := btrim(coalesce(p_phone, ''));
begin
  if uid is null then raise exception 'Connexion requise' using errcode = '42501'; end if;
  select (prices->>'XOF')::numeric into price from public.plans where plans.id = p_plan and active and buyable;
  if price is null or price <= 0 then raise exception 'Offre inconnue'; end if;
  if txn !~ '^[A-Z0-9.\-]{6,40}$' then raise exception 'Identifiant de transaction invalide (6 à 40 lettres ou chiffres)'; end if;
  if ph !~ '^\+?[0-9 ]{8,20}$' then raise exception 'Numéro Orange Money invalide'; end if;
  if (select count(*) from public.payments p where p.user_id = uid and p.provider = 'orange_money' and p.status = 'pending') >= 3 then
    raise exception 'Tu as déjà 3 demandes en attente : patiente leur validation';
  end if;
  if exists (select 1 from public.payments p where p.provider = 'orange_money' and p.provider_ref = txn) then
    raise exception 'Cette transaction a déjà été déclarée';
  end if;
  return query
  insert into public.payments as p (user_id, plan_id, provider, amount, currency, status, provider_ref, details)
  values (uid, p_plan, 'orange_money', price, 'XOF', 'pending', txn, jsonb_build_object('phone', ph))
  returning p.id, p.amount, p.status;
end $$;
revoke all on function public.request_om_payment(text, text, text) from public, anon;
grant execute on function public.request_om_payment(text, text, text) to authenticated;

-- 4. Administration : liste des demandes et décision
create or replace function public.admin_om_requests(p_status text default 'pending', lim int default 100)
returns table (id uuid, email text, plan_id text, amount numeric, txn text, phone text, status text, created_at timestamptz, paid_at timestamptz)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform public.admin_guard();
  return query
  select p.id, u.email::text, p.plan_id, p.amount, p.provider_ref, p.details->>'phone', p.status, p.created_at, p.paid_at
  from public.payments p join auth.users u on u.id = p.user_id
  where p.provider = 'orange_money' and (p_status is null or p_status = 'all' or p.status = p_status)
  order by p.created_at desc limit least(greatest(coalesce(lim, 100), 1), 500);
end $$;
revoke all on function public.admin_om_requests(text, int) from public, anon;
grant execute on function public.admin_om_requests(text, int) to authenticated;

create or replace function public.admin_decide_om(p_id uuid, p_approve boolean)
returns timestamptz language plpgsql security definer set search_path = public, auth as $$
declare r public.payments; d int; base timestamptz; fin timestamptz;
begin
  perform public.admin_guard();
  select * into r from public.payments where payments.id = p_id and provider = 'orange_money' for update;
  if r.id is null then raise exception 'Demande introuvable'; end if;
  if r.status <> 'pending' then raise exception 'Demande déjà traitée'; end if;
  if not p_approve then
    update public.payments set status = 'failed', details = coalesce(details, '{}') || jsonb_build_object('decided_by', auth.uid()) where payments.id = p_id;
    insert into public.admin_log (admin_id, action, target, details) values (auth.uid(), 'om_reject', r.provider_ref, jsonb_build_object('payment', p_id));
    return null;
  end if;
  select period_days into d from public.plans where plans.id = r.plan_id;
  select greatest(current_period_end, now()) into base from public.subscriptions where user_id = r.user_id and status = 'active';
  fin := coalesce(base, now()) + make_interval(days => coalesce(d, 30));
  insert into public.subscriptions (user_id, plan_id, status, current_period_end, provider, updated_at)
    values (r.user_id, r.plan_id, 'active', fin, 'orange_money', now())
  on conflict (user_id) do update set plan_id = excluded.plan_id, status = 'active',
    current_period_end = excluded.current_period_end, provider = 'orange_money', updated_at = now();
  update public.payments set status = 'paid', paid_at = now(), details = coalesce(details, '{}') || jsonb_build_object('decided_by', auth.uid(), 'until', fin)
   where payments.id = p_id;
  insert into public.admin_log (admin_id, action, target, details) values (auth.uid(), 'om_approve', r.provider_ref, jsonb_build_object('payment', p_id, 'until', fin));
  return fin;
end $$;
revoke all on function public.admin_decide_om(uuid, boolean) from public, anon;
grant execute on function public.admin_decide_om(uuid, boolean) to authenticated;
