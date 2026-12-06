# B02 - Procès-verbal de recette technique et contrôles de clôture

Date : 2026-12-06. Statut du lot : **implémenté et qualifié sur Preview, réception métier non clôturée**.

## Référentiel

- Projet : MAPIAP Audit & Conseils
- Dépôt : `tawounfouet/mapiap-web`
- PR de base B01 : [#53](https://github.com/tawounfouet/mapiap-web/pull/53)
- PR fonctionnelle B02 : [#54](https://github.com/tawounfouet/mapiap-web/pull/54)
- Projet Neon : `mapiap-backend` / `red-surf-55645358`
- Branche Neon : `development` / `br-tiny-lab-bgnhrra9`
- Branche GitHub : `feat/mapiap-b02-neon-auth-rbac`
- Preview B02 : `https://mapiap-web-git-feat-mapiap-b-243553-thomas-awounfouets-projects.vercel.app`

## Livrables applicatifs disponibles

- Formulaire `/admin/connexion` et layout `/admin` utilisant les composants et tokens MAPIAP.
- Neon Managed Better Auth pour l'identité, avec inscription publique bloquée.
- Matrice de permissions `admin`, `editor`, `reader`.
- Vérification serveur du sujet Neon Auth, de l'email vérifié, du statut `active` et des rôles accordés.
- Contrôle de la branche SQL réelle via `current_setting('neon.branch_id', true)`.
- API `/api/admin/me` protégée, réponses 401/403/503 et `Cache-Control: no-store`.
- Refus de conclure à une déconnexion réussie quand Neon Auth n'a pas confirmé la révocation.
- Tests automatiques de permissions et d'autorisations serveur, y compris révocation, panne et branche erronée.
- Script d'amorçage manuel et tests de ses garde-fous, sans création d'identité ou attribution de rôle sans approbation.

## Inventaire de sécurité vérifié sur Neon Development

| Contrôle                                      | Constat                                                  |
| --------------------------------------------- | -------------------------------------------------------- |
| Inscription publique Neon Auth                | Désactivée                                               |
| Email vérifié requis                          | Oui                                                      |
| Rôle SQL `mapiap_authz_dev`                   | Présent, SELECT limité à `app_users` et `app_user_roles` |
| SELECT sur `contact_requests`                 | Refusé                                                   |
| UPDATE sur `app_user_roles`                   | Refusé                                                   |
| CREATE dans `public`                          | Refusé                                                   |
| Utilisateurs applicatifs au dernier contrôle  | 0                                                        |
| Attributions applicatives au dernier contrôle | 0                                                        |
| Tables applicatives sur Neon Production       | 0, aucune migration B02 de production                    |

## Preuves automatisées

- La CI B02 précédente au commit `8c9b8a84` : format, lint, typecheck, unitaires, schéma SQL, build, E2E et consentement réussis.
- Les nouveaux tests `authorization.test.ts` couvrent un sujet sans rôle, un email non vérifié, les permissions, la révocation par suspension, les erreurs fournisseur et le refus d'une branche inattendue.
- Les tests `b02-admin-bootstrap.static.test.mjs` contrôlent le mode dry-run, le refus depuis CI et le refus sans approbation.
- **Validation définitive sur le SHA le plus récent : contrôler les workflows GitHub avant revue.**
- Le statut Vercel `READY` ne prouve pas une connexion d'un compte habilité.

## Scénarios de recette fonctionnelle avec un vrai titulaire

| Scénario                                          | Statut                                   |
| ------------------------------------------------- | ---------------------------------------- |
| Login réel email vérifié                          | En attente de titulaire confirmé         |
| Accès réel `admin` : 200 et dashboard             | En attente de compte habilité            |
| Compte réel sans rôle : 403                       | En attente de compte d'essai autorisé    |
| Suspension et révocation du compte d'essai        | En attente de compte d'essai autorisé    |
| Déconnexion, session invalidée et réaccès refusé  | En attente de compte d'essai autorisé    |
| Contrôle effectif 503 quand Neon est indisponible | Test simulé, chaos-test réel à planifier |

## Décisions et validations bloquantes

1. Approbation écrite par MAPIAP de l'identité du premier administrateur et de son email professionnel réel.
2. Confirmation de la matrice RBAC, des prérogatives de publication et de gestion des messages.
3. Création et vérification du compte Neon Auth via le parcours de provisionnement approuvé.
4. Exécution contrôlée du runbook `B02_FIRST_ADMIN_RUNBOOK.md` sur Development et preuve des tests réels.
5. Validation des contrôles de mise en production, notamment la protection insuffisante de la branche Neon `production` sur le forfait actuel.

**Décision à date : le socle technique B02 peut être préparé pour revue, mais la clôture complète et le GO production ne doivent pas être déclarés tant que ces preuves font défaut.**
