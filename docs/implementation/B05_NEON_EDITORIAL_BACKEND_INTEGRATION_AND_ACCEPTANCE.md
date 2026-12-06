# MAPIAP - B05 : raccordement du CMS éditorial à Neon

**Date :** 6 décembre 2026  
**Dépôt :** `tawounfouet/mapiap-web`  
**Branche :** `feat/mapiap-b05-neon-editorial-integration`  
**Base :** `feat/mapiap-b05-editorial-ui-first`  
**Statut :** code de raccordement proposé, **aucun GO production, aucun test de session réelle**.

## 1. Décision de reprise

Après le prototype `/demo/b05`, on reprend la connexion au backend tout en maintenant
le principe de séparation de la recette B00-B04. Il n'est pas autorisé de déclarer ces
lots clos sur le seul fondement d'une CI verte.

Le prototype UX original reste autonome et utilise toujours des données fictives.
Les nouvelles pages `/admin/actualites` utilisent une véritable connexion PostgreSQL
**uniquement lorsque la configuration de la branche et le rôle SQL ont été vérifiés**.

## 2. Livrables applicatifs de cette tranche

| Domaine          | Fichier / point d'entrée                        | Contrat                                           |
| ---------------- | ----------------------------------------------- | ------------------------------------------------- |
| Navigation       | `/admin/actualites`                             | Lien conditionné par `articles.read`              |
| Liste            | `src/app/admin/(protected)/actualites/page.tsx` | Articles réellement présents en base              |
| Création         | `/admin/actualites/nouveau`                     | `articles.write` côté serveur                     |
| Fiche            | `/admin/actualites/[id]`                        | Lecture RBAC et aperçu interne                    |
| Édition          | `editorial-service.ts`                          | Révision atomique + contrôle de version           |
| Workflow         | `transitionEditorialArticle`                    | `draft -> in_review -> approved -> published`     |
| Publication      | Flag `MAPIAP_EDITORIAL_PUBLISH_ENABLED`         | Désactivé par défaut et refus de production       |
| Site public      | `NeonArticleRepository`                         | Lecture seulement via la vue `published_articles` |
| Prévisualisation | `findPreviewBySlug`                             | Accès via le Draft Mode/secret préexistant        |
| Migration        | `0009_published_articles_read_model.sql`        | Vue filtrée `status='published'`                  |

## 3. Sécurité et invariants

- Aucune inscription publique ni rôle implicite : chaque opération commence par
  `getAdminAccess(permission)`, ce qui exige une session Neon Auth vérifiée,
  un compte `active` et une attribution `app_user_roles`.
- Tous les SQL sont paramétrés via `@neondatabase/serverless`.
- Les branches autorisées sont **exclusivement** :
  - `development` : `br-tiny-lab-bgnhrra9` ;
  - `staging-preview` : `br-morning-waterfall-bgaag1y2`.
- Les branches Auth, Editorial et lecture publique doivent correspondre ; les connexions croisées Dev/Preview sont refusées.
- Chaque requête vérifie `current_setting('neon.branch_id', true)` et `current_user`.
  Un propriétaire de base ou une connexion vers `production` est refusé.
- Le runtime de rédaction attend le rôle `mapiap_editorial_dev` en Development
  ou `mapiap_editorial_preview` en Preview.
- La lecture publique attend un rôle distinct,
  `mapiap_editorial_public_dev` ou `mapiap_editorial_public_preview`.
- Le rôle public ne doit recevoir que `SELECT` sur la vue
  `published_articles`, **jamais** sur `articles` ou `article_revisions`.
- Les actions d'écriture retournent un conflit sur une version obsolète ou un
  changement d'état inattendu. Elles ne prennent jamais le rôle à partir du navigateur.
- Les révisions sont insérées avec la mise à jour des articles dans une **même
  instruction SQL atomique**.
- Aucune opération de suppression physique, de masse ou de publication production.

### Politique de provisioning des rôles

Créer les rôles SQL **via un processus contrôlé**, sur la branche cible, avec
des credentials uniques placés dans un coffre :

- `mapiap_editorial_dev` : `USAGE` sur `public`, `SELECT/INSERT/UPDATE` sur
  `articles`, `SELECT/INSERT` sur `article_revisions`, `SELECT(id,auth_subject,status)`
  sur `app_users`. Ni `DELETE`, ni DDL, ni accès Contact ou gestion des rôles.
- `mapiap_editorial_public_dev` : `USAGE` sur `public`, `SELECT` sur
  `published_articles` uniquement.
- Reproduire sur `staging-preview` avec des comptes **différents**.
- Ne pas choisir un profil `read_write` global sur tout le schéma `public`,
  qui octroierait trop de droits aux tables Contact et identité.
- Contrôler `has_table_privilege` et `current_user` sur chaque rôle avant raccordement.
- Aucun identifiant ou mot de passe n'est consigné dans ce document.

**Mise à jour vérifiée le 6 décembre 2026 :** en Development uniquement,
`mapiap_editorial_dev` et `mapiap_editorial_public_dev` ont été créés
avec `NOLOGIN`. Leurs autorisations ont été contrôlées directement dans
PostgreSQL : lecture Contact refusée pour les deux, écriture des rôles
utilisateurs refusée, et lecture des articles bruts refusée au rôle public.
Ils ne sont pas connectables et **aucun secret runtime n'a été configuré**.
Les scripts de reprise sont
`db/permissions/B05_EDITORIAL_ROLES_DEVELOPMENT.sql` et
`db/permissions/B05_EDITORIAL_ROLES_PREVIEW.sql`.

## 4. Paramètres et modes

```dotenv
# Serveur uniquement, jamais NEXT_PUBLIC_*
MAPIAP_EDITORIAL_DATABASE_URL=
MAPIAP_EDITORIAL_NEON_BRANCH_ID=br-tiny-lab-bgnhrra9

MAPIAP_ARTICLE_PUBLIC_DATABASE_URL=
MAPIAP_ARTICLE_PUBLIC_NEON_BRANCH_ID=br-tiny-lab-bgnhrra9

# Fermé par défaut : ne pas activer sans recette et décision MAPIAP
MAPIAP_EDITORIAL_PUBLISH_ENABLED=false

# Mode du site : conserve "local" tant que la recette complète n'est pas acquise
CONTENT_SOURCE=local
```

Ne régler `CONTENT_SOURCE=neon` sur une Preview habilitée qu'après la migration
`0009`, la création du rôle public limité et la confirmation du circuit de
publication. Ce mode est **refusé en production**.

Le mode `CONTENT_SOURCE=local` reste inchangé pour le site public. Les articles
fictifs de `/demo/b05` ne sont pas migrés en base.

## 5. Migration 0009

La migration crée une **vue de lecture publique uniquement**, sans autoriser la
lecture de `articles` au rôle public.

À appliquer via le mécanisme de migration B01, sur **development seulement** après
revue, puis sur `staging-preview` une fois cette branche équipée.
La branche production n'est pas visée.

```bash
# Exécuter uniquement avec une connexion de migration non-production approuvée
node scripts/db-migrate.mjs --dry-run
node scripts/db-migrate.mjs
```

**Mise à jour opérationnelle :** la migration `0009` a été exécutée
transactionnellement sur Neon Development (`br-tiny-lab-bgnhrra9`) et sa
version apparaît au registre de migrations. Les rôles Dev à privilèges
limités existent mais sont `NOLOGIN`.
Aucun de ces changements n'a concerné Staging ou Production.

## 6. Matrice de recette B05 connecté

| Cas                             | Résultat requis                                | Preuve              |
| ------------------------------- | ---------------------------------------------- | ------------------- |
| Anonyme sur `/admin/actualites` | Redirection `/admin/connexion`                 | Playwright          |
| Compte sans rôle                | Refus 403                                      | Test réel B02       |
| Compte lecteur                  | Liste et lecture, pas de création              | Test réel           |
| Compte éditeur                  | Création d'un brouillon et soumission          | Test réel           |
| Compte admin                    | Approbation d'un article en relecture          | Test réel           |
| Édition d'un brouillon          | Révision ajoutée, version incrémentée          | SQL + UI            |
| Conflit de version              | Écriture refusée (409 logique)                 | Test transactionnel |
| Slug dupliqué                   | Refus et aucune révision additionnelle         | SQL                 |
| Concurrence des transitions     | Seule la transition depuis le bon statut gagne | SQL                 |
| Mauvaise branche / mauvais rôle | Backend indisponible, aucune donnée            | Test réel           |
| Mode publication non activé     | Refus même pour admin                          | Test réel           |
| Source publique locale          | Aucune modification du site MAPIAP             | Comparatif          |
| Source publique Neon en Preview | Uniquement les articles publiés                | Test réel           |
| Retour au mode local            | Public inchangé et contenu Neon conservé       | Test réel           |
| Protection de production        | Aucune migration, rôle ou article créé         | Inventaire Neon     |

**État :** cette matrice indique les tests **à effectuer**, pas des tests déjà réalisés.

## 7. Périmètre hors tranche B05-1

- Ajout des catégories, SEO avancé, visuel de couverture et lien `media_usages`
  aux articles persistants.
- Workflow de refus/reprise de relecture, audit des transitions, suspension d'une
  publication et rollback éditorial.
- Notifications Resend liées au CMS.
- Gestion du premier compte administrateur réel avant approbation par MAPIAP.
- Activer le CMS en production, migration de contenu client ou import de média réel.
- Synchronisation de la charte officielle, validation de pages légales et politique RGPD.

Ces limites empêchent de déclarer le CMS complet ou MAPIAP prêt à publier.

## 8. Clôture B00-B04 : bilan et réserves

| Lot | Preuve observée                                             | État de clôture                                                     |
| --- | ----------------------------------------------------------- | ------------------------------------------------------------------- |
| B00 | Projet dédié, branches Neon, dossiers environnement/release | Recette métier/organisation incomplète                              |
| B01 | Migrations `0001..0008` et tables en Development            | Tests reproductibilité Preview et protection production à compléter |
| B02 | Neon Auth et RBAC codés, contrôles automatisés              | Aucun premier administrateur MAPIAP approuvé et testé               |
| B03 | Outbox/Resend codés, tests SQL synthétiques                 | Domaine, boîte de réception, clé, webhook et envoi réel absents     |
| B04 | Buckets DEV et médiathèque sécurisée codée                  | Recette upload/publish réelle par admin absent, Preview à qualifier |

**Décision à cette date : GO développement B05 sur branche dédiée, NO-GO
déploiement production et NO-GO clôture B00-B04.**

## 9. Séquence de reprise recommandée

1. Revoir la PR B05 backend et vérifier les contrôles CI au SHA exact.
2. Préparer `staging-preview` : compute, schéma, rôles distincts et secrets.
3. Faire confirmer l'identité et les droits du premier administrateur par Yves.
4. Recetter réellement B02, puis le formulaire B03 et les médias B04.
5. Faire approuver les règles de publication, les mentions RGPD et les médias.
6. Tester B05 avec un brouillon synthétique sur Development.
7. Fusionner les PR dans leur ordre d'empilement après GO formel, sans
   fermer artificiellement les blockers `release/production-inputs.json`.

Aucune fusion sur `main` ni changement de production n'est inclus dans cette tranche.

## 10. Vérifications Neon Development effectuées

- Migration `0009` appliquée uniquement sur `development`.
- Vue `public.published_articles` créée avec `security_barrier=true`.
- Deux rôles NOLOGIN créés, sans droits SUPERUSER, CREATEDB, CREATEROLE ou BYPASSRLS.
- `mapiap_editorial_dev` : SELECT/UPDATE articles et INSERT révisions autorisés ; SELECT Contact et UPDATE des rôles refusés.
- `mapiap_editorial_public_dev` : SELECT sur la vue publié autorisé ; SELECT sur table articles, SELECT Contact et UPDATE rôles refusés.
- Vérification directe des données sur Development : **0 utilisateur, 0 rôle attribué, 0 article, 0 révision**.
- Production : aucune table métier MAPIAP à la date du contrôle.

**Pas de session réelle, pas de test d'écriture métier, pas de migration Staging et pas de GO production.**
