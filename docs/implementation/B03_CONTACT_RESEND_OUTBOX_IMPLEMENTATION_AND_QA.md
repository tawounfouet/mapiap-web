# B03 - Contact, Resend et Email Outbox : état d'exécution et runbook

Date : 2026-12-06. Statut : **développement et recette technique en cours**, sans GO production.

## Référence et dépendances

- Dépôt `tawounfouet/mapiap-web`, PR B03 `#55`, branchée à terme sur B02 `#54`, elle-même dépendante de B01 `#53`.
- Documents de cadrage : `MAPIAP_RESEND_CONTACT_AND_EMAIL_MANAGEMENT_SPECIFICATION.md` et `MAPIAP_BACKEND_ADMIN_AND_EMAIL_IMPLEMENTATION_PLAN.md`.
- Neon `mapiap-backend`, **development** `br-tiny-lab-bgnhrra9` uniquement.
- Aucune migration appliquée à Neon Production ni modification de données client.

## MAIL-00 à MAIL-06

| Tranche | Réalisé en développement                                                          | Limites                                      |
| ------- | --------------------------------------------------------------------------------- | -------------------------------------------- |
| MAIL-00 | Formulaire public et transport legacy audités                                     | Réception cabinet non confirmée              |
| MAIL-01 | Migrations `0001`-`0005`, contact/events/outbox                                   | Production non migrée                        |
| MAIL-02 | `mapiap_submit_contact` atomique, ID stable, rate gates SQL                       | Flag `neon_outbox` non activé sur production |
| MAIL-03 | Adaptateur Resend 6.42.0 et notification sans message complet                     | Clé et domaine Resend non configurés         |
| MAIL-04 | Claim/lease, MAX 5 tentatives, erreur ambiguë `unknown`, retries, mise en attente | Scheduling à qualifier avant GO              |
| MAIL-05 | Webhook signé SDK, événement minimal, déduplication et réconciliation             | Webhook Resend réel à configurer             |
| MAIL-06 | `/admin/messages` et détail, rôle `contacts.read`                                 | Premier admin B02 en attente de validation   |

### Contrainte de fiabilité

La Server Action retourne `success` **après** le commit Contact + Outbox, jamais après l'acceptation de l'email. Un callback `after()` peut lancer un envoi opportuniste, et un cron quotidien `vercel.json` fait office de filet de récupération lorsque son secret est configuré. Le cron est réservé à la production selon Vercel. Il ne garantit pas une reprise instantanée sur Hobby. `CONTACT_NOTIFICATIONS_ENABLED=false` empêche tout envoi en l'absence de recette.

Le transport legacy n'est pas activé en parallèle du nouveau backend : `CONTACT_BACKEND_MODE=neon_outbox` choisit Neon, toute autre valeur conserve le transport précédent. La commande de retour à legacy ne transforme pas les demandes déjà en base.

### Rôles SQL dédiés en DEV

- `mapiap_contact_ingest_dev` : EXECUTE ingestion atomique uniquement, zéro lecture directe des contacts.
- `mapiap_email_dispatch_dev` : EXECUTE claim et complete outbox uniquement.
- `mapiap_resend_webhook_dev` : EXECUTE événement de livraison uniquement.
- `mapiap_messages_read_dev` : SELECT contact_requests, outbox, événements, sans UPDATE.
- `mapiap_authz_dev` : permission B02 de vérification des rôles, sans accès aux contacts.

Les URLs de connexion doivent provenir du gestionnaire de secrets Neon et ne sont jamais publiées dans le dépôt. Chaque fonction SQL refuse une branche qui ne correspond pas à la branche attendue de l'environnement.

## Preuve SQL déjà réalisée

Le test transactionnel synthétique a validé : insertion Contact et Outbox dans la même transaction, répétition d'un `submission_id` sans doublon, claim, `accepted`, événement `email.delivered`, répétition de l'événement dédupliquée, statut final `delivered`.

Le test a explicitement levé l'exception `B03_TRANSACTION_ROLLBACK_OK`, annulant **toutes les données synthétiques**. Contrôle après rollback : `0` contact, `0` outbox, `0` événement. Aucune API Resend appelée.

## Activer le mode Neon sur un environnement de recette autorisé

1. Obtenir l'accord écrit sur la base de traitement et le texte de confidentialité, notamment les sous-traitants Neon / Resend.
2. Confirmer le destinataire de test et l'expéditeur vérifié dans le workspace Resend MAPIAP.
3. Définir les variables serveur des rôles dédiés par branche, puis vérifier les droits SQL depuis chaque connexion (aucun rôle `neondb_owner` dans le runtime).
4. Activer `CONTACT_BACKEND_MODE=neon_outbox` seulement sur la Preview qui dispose de Neon. Tant que les adresses ne sont pas prouvées, laisser le mode legacy/indisponible.
5. Tester une soumission de recette avec référence, puis deux soumissions au même identifiant (une seule outbox).
6. Configurer `RESEND_API_KEY` avec permissions d'envoi restreintes et `RESEND_WEBHOOK_SECRET` par environnement. Garder `CONTACT_NOTIFICATIONS_ENABLED=false` jusqu'aux validations.
7. Configurer `EMAIL_DISPATCHER_SECRET` ou `CRON_SECRET` long et aléatoire ; ne jamais ouvrir la route de dispatch sans authentification.
8. Activer l'envoi en Preview vers **une boîte de test approuvée uniquement**, puis relever l'identifiant Resend, l'état webhook et la preuve de réception expurgée.
9. Rejouer le webhook signé, un faux webhook, une panne Resend et un cas de retour SQL incertain ; vérifier les statuts.
10. Effectuer un test d'accès anonyme `/admin/messages` (refus), puis admin réel B02 habilité (lecture uniquement).

## Conditions bloquantes

- Pas de workspace Resend accessible depuis cette conversation, et aucune adresse expéditrice / destinataire approuvée.
- DNS SPF/DKIM/DMARC et coexistence avec les MX non vérifiés.
- L'adresse nominale de l'administrateur MAPIAP B02 n'est pas confirmée.
- Vercel avait signalé la limite quotidienne des déploiements, réévaluer avant tout nouveau build Preview.
- Respecter les gates RC-002, RC-007, RC-013, ainsi que l'isolement dev/preview/production.

## Stratégie de retour arrière

Laisser `CONTACT_NOTIFICATIONS_ENABLED=false` coupe l'envoi sans supprimer les demandes. Remettre `CONTACT_BACKEND_MODE=legacy_webhook` réactive uniquement le transport historique, si son URL et sa sécurité sont encore valides. Garder les migrations et l'outbox pour réconciliation, sans suppression SQL. Ne jamais purger des demandes non traitées pendant un rollback.

**Aucun compte de production ou clé Resend n'est inventé, aucun email réel envoyé avant approbation.**

## Ajustement de sécurité 0005

La fonction de claim d'outbox traite exclusivement `contact_notification` pour l'agrégat `contact_request`. Elle ignore les futures tâches d'invitation ou éditoriales et ne modifie pas leurs leases expirés.
