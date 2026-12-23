# Hébergement chez Cloudflare

L'app (fichiers) va chez Cloudflare. Les comptes, la base et les paiements restent chez Supabase : les deux se parlent seuls.

## Première mise en ligne
1. Tableau de bord Cloudflare → **Workers & Pages** → **Create application** → **GitHub**.
2. Autorise l'accès au dépôt `Porte-de-la-russie`, puis choisis-le.
3. Réglages :
   - nom du projet : `quantora` (obligatoire, identique à `wrangler.jsonc`) ;
   - dossier racine (*Root directory*, parfois dans les réglages avancés) : `trading` ;
   - commande de build : vide ;
   - commande de déploiement : `npx wrangler deploy`.
4. **Save and Deploy**. L'adresse finit par `.workers.dev`.

Ensuite, chaque fusion dans `main` met le site à jour toute seule.

## Après chaque changement d'adresse (workers.dev, puis le vrai domaine)
- Supabase → **Authentication → URL Configuration** : *Site URL* et *Redirect URLs*.
- Supabase → **Edge Functions → Secrets** : `APP_URL` et `ALLOWED_ORIGINS`.
- Application Android : `START` et `HOSTS` dans `MainActivity.java`, `offline.html`, puis nouvel APK.

## Fichiers
`wrangler.jsonc` (réglages), `hosting/worker.js` (pages de dossier et erreurs 404), `_headers` (sécurité), `.assetsignore`
(ce qui n'est jamais mis en ligne : base, scripts, documentation).
