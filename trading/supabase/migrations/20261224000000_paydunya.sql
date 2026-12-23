-- Paiement automatique par PayDunya : nouveau prestataire accepté dans la table des paiements
alter table public.payments drop constraint if exists payments_provider_check;
alter table public.payments add constraint payments_provider_check
  check (provider in ('paydunya', 'cinetpay', 'stripe', 'test', 'orange_money'));
create unique index if not exists payments_paydunya_ref on public.payments (provider_ref) where provider = 'paydunya';
