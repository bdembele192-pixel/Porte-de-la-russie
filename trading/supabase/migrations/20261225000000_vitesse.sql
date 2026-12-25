-- Vitesse : mêmes droits qu'avant, mais auth.uid() est calculé une fois par requête et non pour chaque ligne.
alter policy "profil : lire le sien" on public.profiles using ((select auth.uid()) = id);
alter policy "profil : modifier le sien" on public.profiles using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
alter policy "lire sa progression" on public.progress using ((select auth.uid()) = user_id);
alter policy "créer sa progression" on public.progress with check ((select auth.uid()) = user_id);
alter policy "modifier sa progression" on public.progress using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
alter policy "supprimer sa progression" on public.progress using ((select auth.uid()) = user_id);
alter policy "abonnement : lire le sien" on public.subscriptions using ((select auth.uid()) = user_id);
alter policy "paiements : lire les siens" on public.payments using ((select auth.uid()) = user_id);
alter policy "ordres : lire les siens" on public.real_orders using ((select auth.uid()) = user_id);
alter policy "ordres : ajouter les siens" on public.real_orders with check ((select auth.uid()) = user_id);
alter policy "ordres : supprimer les siens" on public.real_orders using ((select auth.uid()) = user_id);
create index if not exists payments_plan on public.payments (plan_id);
create index if not exists subscriptions_plan on public.subscriptions (plan_id);
create index if not exists admin_log_admin on public.admin_log (admin_id);
