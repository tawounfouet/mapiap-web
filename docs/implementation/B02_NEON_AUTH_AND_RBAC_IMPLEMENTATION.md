# B02 - Neon Managed Auth et RBAC applicatif

Date : 2026-12-06. Statut : **implémentation en revue**. Aucune fusion ni publication en production.

## Contexte vérifié

- Code B02 construit sur PR #53 (B01), non encore fusionnée dans `main`.
- Projet Neon `mapiap-backend` / `red-surf-55645358`.
- Branche `development` : `br-tiny-lab-bgnhrra9`.
- Managed Better Auth est activé sur `development` ; inscription publique désactivée.
- Tables métier `app_users` et `app_user_roles` sont issues de la migration `0001`.

## Flux de sécurité implémenté

1. Le collaborateur ouvre `/admin/connexion`.
2. Un formulaire serveur utilise `@neon/auth/next/server` pour identifier l'utilisateur.
3. Le cookie de session HTTP-only est vérifié côté serveur via Neon Auth.
4. Le serveur requête uniquement le sujet d'identité issu de cette session dans `app_users.auth_subject`.
5. L'état `active` et un ou plusieurs rôles explicites dans `app_user_roles` sont obligatoires.
6. L'application contrôle l'autorisation sur chaque accès à `/admin` et `/api/admin/me`.
7. Une panne Auth, une erreur SQL ou un décalage d'identifiant de branche Neon refusent l'accès.

Aucun rôle n'est attribué par `signIn`, par l'adresse email, par un champ du navigateur ou par la simple présence d'un compte Neon Auth. Les permissions ne sont pas dérivées des rôles internes du fournisseur Neon Auth.

## Rôles MAPIAP B02

| Permission                              | admin | editor | reader |
| --------------------------------------- | :---: | :----: | :----: |
| Tableau de bord                         |  oui  |  oui   |  oui   |
| Lire articles / pages / médias          |  oui  |  oui   |  oui   |
| Éditer articles / pages / médias        |  oui  |  oui   |  non   |
| Publier des articles / pages            |  oui  |  non   |  non   |
| Lire et traiter les messages de contact |  oui  |  non   |  non   |
| Gérer utilisateurs et paramètres        |  oui  |  non   |  non   |
| Lire les journaux d'audit               |  oui  |  non   |  non   |

Cette politique est prudente par défaut et doit être validée par Yves avant le déploiement.

## Rôle PostgreSQL à privilèges minimaux

Sur `development`, le rôle `mapiap_authz_dev` a été créé et ses autorisations ont été réduites :

- SELECT sur `public.app_users` et `public.app_user_roles` uniquement.
- Pas de SELECT sur `contact_requests`.
- Pas de modification des rôles, pas de CREATE, SUPERUSER ou BYPASSRLS.

Utiliser sa chaîne de connexion uniquement côté serveur dans `MAPIAP_AUTHZ_DATABASE_URL`. Ne pas utiliser le rôle `mapiap_runtime_dev` pour l'autorisation.

## Variables obligatoires pour activer l'admin

```dotenv
NEON_AUTH_BASE_URL=
NEON_AUTH_COOKIE_SECRET=
MAPIAP_AUTHZ_DATABASE_URL=
MAPIAP_AUTHZ_NEON_BRANCH_ID=br-tiny-lab-bgnhrra9
```

- `NEON_AUTH_BASE_URL` est l'URL de Better Auth pour **la même branche Neon**.
- `NEON_AUTH_COOKIE_SECRET` doit être généré par un générateur cryptographique (32 caractères minimum).
- Le backend compare la valeur de `MAPIAP_AUTHZ_NEON_BRANCH_ID` avec `current_setting('neon.branch_id', true)` obtenue dans la base.
- Ne pas dupliquer ces variables sur Vercel Production ni partager des valeurs de Preview avec Production.

## Initialisation du premier administrateur : opération manuelle requise

Aucun compte ni rôle `admin` n'est créé automatiquement. Après approbation par le cabinet :

1. Provisionner un compte par un parcours d'invitation ou de création contrôlée Neon Auth.
2. Vérifier la propriété de l'adresse et l'identité de son titulaire.
3. Récupérer l'identifiant réel `user.id` du compte Neon Auth (jamais un email supposé).
4. Dans une transaction explicite, créer l'entrée `app_users` avec `auth_subject=user.id`, `status='active'` et la seule attribution `app_user_roles` approuvée.
5. Conserver une trace d'autorisation (sans mot de passe) et vérifier immédiatement un test 403 pour tout autre compte.
6. Exiger une procédure de révocation et une seconde approbation pour les promotions en `admin`.

Aucune écriture directe dans `neon_auth` n'est autorisée par le code applicatif.

## Contrats de refus

- Session absente : redirection vers `/admin/connexion`, API `401`.
- Session présente mais rôle manquant ou désactivé : accès refusé, API `403`.
- Secrets absents, réseau indisponible, base indisponible ou branche inattendue : refus fermé, API `503`.
- `/admin/connexion`, `/admin/acces-refuse` et `/admin/indisponible` restent publics et `noindex`.
- `/api/admin/me` ne renvoie ni email ni données personnelles en cas de refus, et interdit la mise en cache.
- Les futures actions du CMS doivent appeler la même fonction d'autorisation à l'intérieur de chaque Server Action ou route API, au-delà de la protection du layout.

## Tests attendus

- [x] Tests unitaires purs de la matrice RBAC et de la politique deny-by-default.
- [ ] CI format, lint, typecheck, unitaires, build et Playwright sur le SHA final.
- [ ] Smoke réel : login autorisé avec compte d'essai habilité (non créé pour B02).
- [ ] Smoke réel : login non habilité `403` sans exposition des données.
- [ ] Test d'invalidation de compte `suspended` et perte immédiate des permissions.
- [ ] Test d'une URL `MAPIAP_AUTHZ_DATABASE_URL` sur branche incorrecte `503`.
- [ ] Validation RGPD/retention et contrôle des accès par Yves.
- [ ] Vérification de l'absence de cookies de session sur les chemins publics.

## Périmètre volontairement non réalisé

- Gestion des comptes et invitations depuis `/admin/utilisateurs` (B09).
- Pages CMS, médias et actualités réels (B04-B07).
- Workflow Resend et contact (B03).
- Modifications DNS / publication officielle (B10).

**Ne pas merger ni déployer en production sans CI verte et validation du bootstrap admin.**
