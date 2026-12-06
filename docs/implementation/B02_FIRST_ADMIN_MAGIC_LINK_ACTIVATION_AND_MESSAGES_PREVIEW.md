# MAPIAP - Activation sécurisée du premier administrateur et recette Messages

Date : 6 décembre 2026  
Branche : `feat/mapiap-admin-messages-inbox`  
Environnement : Vercel Preview isolée, Neon `development` uniquement  
Statut : **développement / activation personnelle non effectuée / aucun GO production**

## 1. Identité approuvée

- Adresse du titulaire validée par Yves : `webmaster.mapiap@gmail.com`.
- Compte existant dans Neon Auth Development, créé sans mot de passe.
- Le 6 décembre 2026, `neon_auth.user.emailVerified = false` et
  aucun enregistrement dans `app_users` ni `app_user_roles`.
- Il est interdit de forcer `emailVerified=true` par SQL,
  de créer un mot de passe au nom du titulaire, de lui attribuer
  le rôle applicatif avant une véritable authentification vérifiée
  ou d'intervenir dans Neon Production.

## 2. Solution de première connexion

Managed Better Auth Magic Link est activé uniquement sur Neon Development :

- `enabled=true`
- `disable_sign_up=true`
- expiration 10 minutes
- `require_email_verification=true` reste actif
- mot de passe et inscription libre non requis pour le lien.

Le domaine de Preview de la branche a été ajouté à la liste
des domaines de redirection autorisés dans Neon Auth.

Les routes ajoutées :

- `/admin/activation` : saisie de l'adresse autorisée, demande de lien.
- `/admin/activation-verification` : confirmation d'une session effective
  et du statut `emailVerified` **sans octroyer de rôle**.
- `/admin/connexion` : conserve le parcours mot de passe et propose
  le parcours du lien temporaire.

La route serveur `/api/auth/[...path]` filtre les demandes Magic Link sur l'e-mail exact fixé dans
`MAPIAP_FIRST_ADMIN_EMAIL` sur la branche Preview et refuse Vercel Production,
les autres branches Neon et l'absence de configuration d'authentification.

## 3. Variables configurées sur la Preview de la branche

Déjà ajoutées, ciblées sur `feat/mapiap-admin-messages-inbox` :

- `NEON_AUTH_BASE_URL` vers Neon Development ;
- `MAPIAP_AUTHZ_NEON_BRANCH_ID`, `MAPIAP_MESSAGES_NEON_BRANCH_ID`,
  `MAPIAP_MESSAGES_MANAGE_NEON_BRANCH_ID`,
  `MAPIAP_EDITORIAL_NEON_BRANCH_ID`, `MAPIAP_MEDIA_NEON_BRANCH_ID`
  vers `br-tiny-lab-bgnhrra9` ;
- `MAPIAP_FIRST_ADMIN_EMAIL`, configuré avec l'adresse approuvée ;
- `CONTACT_NOTIFICATIONS_ENABLED=false`,
  `MAPIAP_EDITORIAL_PUBLISH_ENABLED=false`, `CONTENT_SOURCE=local`.

## 4. Secrets restants : configuration contrôlée dans Vercel

Les secrets suivants ne sont **pas encore présents sur cette branche** :

- `NEON_AUTH_COOKIE_SECRET` : une nouvelle valeur aléatoire forte,
  au moins 32 caractères, directement dans Vercel en type Sensitive.
- `MAPIAP_AUTHZ_DATABASE_URL` : connexion via `mapiap_authz_dev`,
  **pas** `neondb_owner`.
- `MAPIAP_MESSAGES_DATABASE_URL` : connexion via
  `mapiap_messages_read_dev`, lecture seule.
- `MAPIAP_MESSAGES_MANAGE_DATABASE_URL` : connexion via
  `mapiap_messages_manage_dev`, exécution du workflow uniquement.

Ne jamais déposer les valeurs dans GitHub, dans un ticket, dans ce document
ou dans la conversation. Les rôles PostgreSQL doivent être contrôlés depuis
leur propre connexion avec `current_user` et l'identifiant réel de branche.

La création automatisée de la connexion `messages_manage_dev` n'a pas
été possible. Le rôle est **resté NOLOGIN**. L'opérateur autorisé devra
provisionner des credentials restreints en suivant les scripts
`db/permissions/B05_MESSAGES_MANAGE_DEVELOPMENT.sql` et le registre
des accès. Ne jamais utiliser un rôle administrateur SQL dans la Preview.

L'envoi de notification Resend reste désactivé.

## 5. Recette applicative

1. Vérifier les quatre secrets ci-dessus via Vercel Preview sans les afficher.
2. Redéployer la branche avec ces variables ; vérifier que le déploiement est READY.
3. Depuis la boîte autorisée, demander un lien via `/admin/activation`.
4. Ouvrir le lien sous 10 minutes depuis cette boîte, sur la même Preview.
5. Constater `emailVerified=true` dans Neon et une session réelle.
6. Appliquer le bootstrap B02 du premier admin uniquement après la preuve
   personnelle de vérification, avec le véritable identifiant Neon Auth
   et une référence d'approbation enregistrée dans le registre privé.
7. Vérifier le retour `200` à `/api/admin/me`, les permissions
   `contacts.read` et `contacts.manage`, et les refus des non-habilités.
8. Tester le module Messages de bout en bout avec une demande synthétique
   autorisée : liste, filtres, fiche, priorité, notes, statut, historique.
9. Tester le parcours du formulaire Contact -> Outbox -> IONOS en conservant
   la notification désactivée jusqu'au GO d'envoi.
10. Archiver les preuves expurgées et ne clôturer B02/B03/B05 qu'après recette.

## 6. État de sécurité

- Aucun mot de passe créé pour le titulaire.
- Aucun droit applicatif accordé sur `app_user_roles`.
- L'activation Magic Link n'autorise aucun nouveau compte.
- Aucun secret de connexion n'est dans le dépôt.
- Aucune mise en production ni mise à jour des données réelles.

**Décision : GO activation utilisateur sur Preview après secrets dédiés ;
NO-GO publication et clôture métier tant que les tests ne sont pas prouvés.**

## 7. Références et restrictions vérifiées

- Neon [Magic Link](https://neon.com/docs/auth/guides/plugins/magic-link) : lien de connexion expirant, contrôle `disable_sign_up`.
- Neon [Password reset](https://neon.com/docs/auth/guides/password-reset) : pour les utilisateurs qui souhaitent ensuite définir un mot de passe, privilégier les composants UI officiels ; le SDK de reset n'est pas entièrement pris en charge.
- Test SQL préalable du workflow Messages : rôle de gestion isolé, sans lecture directe des demandes, et transactions de test intégralement annulées.
- La configuration automatique du mot de passe SQL du rôle de gestion a été refusée par le contrôle de sécurité de l'outil ; **`mapiap_messages_manage_dev` a été remis et vérifié en `NOLOGIN`**. Ce secret doit être provisionné dans le processus approuvé, sans récupération ou transfert automatisé de credentials.

Aucune étape de ce dossier ne permet de contourner `emailVerified` ou l'approbation du premier administrateur.

La demande de lien utilise le client officiel `@neon/auth/next` :
le proxy serveur autorise uniquement l'e-mail approuvé sur la branche Development,
retourne une réponse neutre aux autres adresses et ne permet jamais de création
de compte. Le SDK serveur ne propose pas `signIn.magicLink` dans la version
installée, d'où cette séparation client / proxy serveur.
