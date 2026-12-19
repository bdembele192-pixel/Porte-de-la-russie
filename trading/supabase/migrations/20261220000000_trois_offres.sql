-- Trois offres Pro seulement : une journée, une semaine, un mois (décembre 2026).
-- Les pass de 3 et 6 mois ne sont plus vendus (ils restent dans la table : un abonnement déjà payé garde son offre).
update public.plans set buyable = false where id in ('pro-3m', 'pro-6m');
