# B01 - Migrations PostgreSQL MAPIAP

Ce dossier contient les migrations SQL **forward-only**. L'application Next.js publique reste inchangée sur cette PR.

## Environnements vérifiés

- Projet Neon : `mapiap-backend` / `red-surf-55645358`
- PostgreSQL 17 ; base : `mapiap` ; région : `aws-eu-central-1`
- `production` : `br-purple-cloud-bg4w0dl1` - ne jamais migrer via ce script.
- `development` : `br-tiny-lab-bgnhrra9` - migrations 0001/0002 appliquées, vérifiées.
- `staging-preview` : `br-morning-waterfall-bgaag1y2` - pas encore migrée ni reliée à Vercel.

**Attention :** la branche production n'est pas protégée nativement sur ce forfait. Le script refuse tout ID différent des deux branches non-production connues. Le script vérifie directement `current_setting('neon.branch_id', true)` sur la connexion PostgreSQL et exige une égalité stricte avec `MAPIAP_NEON_BRANCH_ID` avant toute migration. La revue humaine du mapping reste obligatoire.

## Exécuter sur une branche non-production

Prérequis : `psql`, Node.js, une chaîne de connexion à privilège de migration fournie via un coffre, jamais committée.

1. Définir `DATABASE_URL` localement depuis un gestionnaire de secrets.
2. Définir `MAPIAP_NEON_BRANCH_ID=br-tiny-lab-bgnhrra9` (ou branche Preview).
3. Vérifier manuellement dans Neon Console la correspondance URL / branche.
4. Exécuter `node scripts/db-migrate.mjs --dry-run` puis `node scripts/db-migrate.mjs`.
5. Vérifier `SELECT version FROM public.mapiap_schema_migrations ORDER BY version;`.
6. Enregistrer les résultats expurgés dans la preuve de PR ; ne jamais exporter de données Contact.

Le script transmet les secrets à `psql` via `PG*` dans l'environnement du processus enfant, et utilise `--single-transaction`. Une migration déjà inscrite dans le journal est sautée. Un changement de fichier après application n'est **pas** supporté : créer une nouvelle migration. La vérification cryptographique des checksums pourra être renforcée dans le prochain lot.

## Schéma de départ

- `0001` : identités applicatives, rôles, articles, révisions et métadonnées des médias. Pas d'accès Admin automatique après connexion.
- `0002` : demandes Contact, notes, événements, outbox Resend, événements de livraison. **Aucun transport email activé.**

Le runtime doit utiliser un rôle limité, par exemple `mapiap_runtime_dev` sur développement. Ce rôle ne peut pas créer de schéma, n'est pas superutilisateur et ne contourne pas RLS. Le rôle de migration reste distinct.

## Tests

- `node --test tests/db-migrations.static.test.mjs` - contrôles statiques sans accès à Neon.
- Répliquer les migrations sur une base de Preview jetable avant mise en production.
- Vérifier les contraintes, les doubles soumissions et les droits en tests d'intégration.
- Aucun script de rollback destructif automatique. Les restaurations et changements incompatibles nécessitent un runbook validé.

## Etapes suivantes

- Brancher un driver PostgreSQL serveur et verrouiller ses dépendances pnpm.
- Implémenter `Neon Auth` et les vérifications RBAC applicatives, sans ouvrir d'inscription publique.
- Implémenter Contact persistant + outbox dans une transaction serveur (B03).
- Définir le dispatcher Resend, les webhooks signés et les politiques de réessai.
- Tester l'isolation effective des connexions entre Local, Preview et Production.
