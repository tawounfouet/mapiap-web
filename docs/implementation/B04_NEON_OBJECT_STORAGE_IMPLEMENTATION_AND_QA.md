# B04 - Neon Object Storage P0 : implémentation, recette et critères GO

**Date :** 2026-12-06. **Statut :** code en revue, installation Neon Development, aucun GO production.

## 1. Sources de référence

- `MAPIAP_BACKEND_ADMIN_AND_EMAIL_IMPLEMENTATION_PLAN.md`, section 10 (B04-01 à B04-10).
- `MAPIAP_ADMIN_CMS_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md`, section 12.
- `MAPIAP_BACKEND_NEON_AUTH_OBJECT_STORAGE_AND_RESEND_ARCHITECTURE.md`.
- Neon docs : https://neon.com/docs/storage/get-started, https://neon.com/docs/storage/buckets, https://neon.com/docs/storage/objects, https://neon.com/docs/storage/authentication.

## 2. Ressources et séparation

| Ressource                    | Branche Development                                                   | Accès          |
| ---------------------------- | --------------------------------------------------------------------- | -------------- |
| Projet Neon                  | `red-surf-55645358`                                                   | Dédié MAPIAP   |
| Database PostgreSQL          | `mapiap`                                                              | PostgreSQL 17  |
| Branche Neon                 | `br-tiny-lab-bgnhrra9`                                                | Non-production |
| Région                       | `eu-central-1`                                                        | Francfort      |
| Endpoint Object Storage      | `https://br-tiny-lab-bgnhrra9.storage.c-9.eu-central-1.aws.neon.tech` | S3-compatible  |
| `mapiap-private-documents`   | Bucket créé                                                           | `private`      |
| `mapiap-public-media`        | Bucket créé                                                           | `public_read`  |
| `mapiap-contact-attachments` | **Non créé**                                                          | Hors P0        |

**Règle de confidentialité :** les fichiers nouveaux vont exclusivement en bucket privé. Le bucket public est utilisé uniquement après `media.publish` et autorisation admin, texte alternatif, droits et revalidation des octets. Les PDF sont privés, jamais publiés.

Les buckets sont gérés via Neon Console/API ; `neon.ts` n'est pas activé dans cette PR afin d'éviter une seconde source de vérité non vérifiée. Le choix reste à formaliser pour le déploiement de production.

## 3. Migrations SQL

- `0001` : table initiale `media_assets`.
- `0006_media_lifecycle.sql` : états de médias, hash SHA-256, tailles, dimensions, droits, crédits, texte alternatif, publication/archivage, `media_usages`, `media_events` et index.
- `0007_media_exclusive_validation.sql` : statut exclusif `validating` évitant les finalisations concurrentes.

Exécution en transaction sur **development** uniquement. Les migrations peuvent être appliquées à Preview après qualification, puis à Production uniquement après GO et revue des changements de schéma.

Le rôle serveur `mapiap_media_runtime_dev` possède SELECT/INSERT/UPDATE sur `media_assets`, SELECT/INSERT sur `media_usages` et `media_events`, et SELECT restreint aux colonnes nécessaires de `app_users`. Aucun droit DELETE, CREATE, écriture utilisateurs, ni lecture des messages Contact.

## 4. Contrat API applicatif

| Route                             | Méthode  | Capacité                   | Résultat                                   |
| --------------------------------- | -------- | -------------------------- | ------------------------------------------ |
| `/admin/medias`                   | GET page | `media.read`               | Galerie privée                             |
| `/api/admin/media`                | GET      | `media.read`               | 100 derniers fichiers visibles par le rôle |
| `/api/admin/media/uploads`        | POST     | `media.write`              | Média en attente, presigned PUT 120s       |
| `/api/admin/media/{id}/finalize`  | POST     | `media.write` et auteur    | Validation + stockage immuable             |
| `/api/admin/media/{id}/preview`   | GET      | `media.read`, restrictions | Presigned GET image 60s                    |
| `/api/admin/media/{id}/download`  | GET      | `media.read`, restrictions | Presigned GET en téléchargement            |
| `/api/admin/media/{id}/publish`   | POST     | `media.publish` admin      | Copie publique re-encodée                  |
| `/api/admin/media/{id}/unpublish` | POST     | `media.publish` admin      | Retrait objet public d'abord               |
| `/api/admin/media/{id}/archive`   | POST     | `media.publish` admin      | Archivage si aucune référence              |
| `/api/admin/media/maintenance`    | POST     | `media.publish` admin      | Nettoyage des uploads staging expirés      |

Toute route POST requiert une origine strictement identique à l'application et une session validée par Neon Auth avec rôle actif. Les échecs n'exposent jamais des credentials, un objet ou une URL signée.

## 5. Parcours P0

1. Compte Neon Auth actif, email vérifié, rôle `admin` ou `editor`.
2. Demande de réservation (type, extension, taille max 5 Mo, titre, alt, source/crédit/licence).
3. Le serveur compare les IDs de branche réels PostgreSQL et Object Storage.
4. Retour d'une URL PUT limitée au fichier et à une durée de 120s, jamais de credential S3.
5. Le navigateur importe vers `incoming/{uuid}.{ext}` en bucket privé.
6. Finalisation exclusive : HEAD (taille/type), GET, signature magique, contrôle Sharp, dimensions max 8192px et 40 Mpx, calcul SHA-256.
7. Le serveur écrit les **octets vérifiés** sous `private/{uuid}.{ext}` : le PUT signé sur `incoming` ne pourra plus modifier le fichier validé.
8. Mise à jour de la table `media_assets` et insertion de l'événement ; suppression du staging après succès.
9. Image `ready` visible aux collaborateurs habilités. PDF privé accessible seulement à l'admin, téléchargement forcé.
10. L'admin peut publier une image uniquement avec alt et droits : original privé relu, hash vérifié, ré-encodage pour éliminer les EXIF/GPS, publication dans `mapiap-public-media`.
11. Dépublication : suppression du fichier public avant transition vers `ready` ; une erreur ambiguë exige une réconciliation manuelle.
12. Archivage uniquement pour un média `ready` non référencé par `media_usages` ; pas de destruction immédiate de l'original.

Le P0 utilise le navigateur vers S3 directement pour le PUT signé ; il ne fait pas transiter 5 Mo de média par un Server Action, et ne dépend pas du stockage temporaire Vercel.

## 6. Variables serveur par environnement

```dotenv
MAPIAP_MEDIA_DATABASE_URL=
MAPIAP_MEDIA_NEON_BRANCH_ID=br-tiny-lab-bgnhrra9
MAPIAP_STORAGE_ENDPOINT=https://br-tiny-lab-bgnhrra9.storage.c-9.eu-central-1.aws.neon.tech
MAPIAP_STORAGE_REGION=eu-central-1
MAPIAP_STORAGE_NEON_BRANCH_ID=br-tiny-lab-bgnhrra9
MAPIAP_STORAGE_ACCESS_KEY_ID=
MAPIAP_STORAGE_SECRET_ACCESS_KEY=
```

- Créer un credential Neon **scopé uniquement** à `storage:write` sur Development. Il inclut la lecture nécessaire au contrôle des objets.
- Le stockage de credentials via le gestionnaire de secrets Vercel/Neon est obligatoire. Jamais de `NEXT_PUBLIC_*`, de logs ou de commit.
- La version P0 refuse explicitement les branches Neon autres que `development` et `staging-preview`. La production requiert une décision de déploiement distincte.
- Vérifier les URL d'environnement Preview, les scopes du credential et la correspondance du host de storage avec la branche réellement connectée.

## 7. Contrôles de sécurité

- Allowlist : JPEG/PNG/WebP/PDF. SVG, scripts, fichiers sans signature et formats inconnus refusés.
- Taille max 5 MiB, HEAD puis octets/empreinte, dimensions images max 8192x8192 et 40 Mpx, animation refusée.
- Alt + droits d'usage obligatoires pour mise en public ; PDF non publiable.
- La publication ré-encode les images via Sharp et supprime les métadonnées EXIF/GPS.
- Lecteurs `reader` : uniquement médias publiés. `editor` : médias images privés, pas les PDF. `admin` : PDF privés et publication.
- URLs GET privées 60s émises uniquement après RBAC et audit de lecture.
- CORS S3 du fournisseur et absence de CDN doivent être requalifiés dans le navigateur, les origines CORS devront être restreintes avant Production.
- Aucune restauration automatique d'une publication si le retrait physique a échoué.
- Cleanup admin limité aux objets `incoming/` expirés depuis 24h ; pas de suppression des originaux `private/`.

**Note PDF :** le P0 contrôle signature, MIME et taille ; il n'intègre pas d'antivirus ni de détection de contenus actifs PDF. L'upload de documents d'audit ou de fichiers clients sensibles demeure interdit avant validation de la politique de sécurité, du traitement documentaire et des sous-traitants.

## 8. Recette obligatoire

| Test                                           | Résultat exigé                                  | Preuve                    |
| ---------------------------------------------- | ----------------------------------------------- | ------------------------- |
| Visiteur anonyme sur `/admin/medias`           | Redirigé                                        | Playwright                |
| Anonyme/reader sur `/api/admin/media/uploads`  | 401/403, pas d'URL                              | Test E2E                  |
| Editor import JPEG/PNG/WebP                    | Upload privé puis `ready`                       | Session de recette réelle |
| Editor import PDF                              | 403                                             | Test RBAC                 |
| Admin import PDF                               | Téléchargement privé forcé, jamais publié       | Test réel                 |
| Mauvais MIME/extension, SVG, fichier trop gros | 400 ou `rejected`                               | Vitest + recette          |
| Deux finalisations concurrentes                | Une seule transition réussie                    | SQL + test                |
| URL PUT réutilisée après finalisation          | Ne change pas `private/`                        | Test réel                 |
| URL GET privée expirée                         | Expire et refuse l'accès                        | Test réel                 |
| Admin publie sans alt/licence                  | 409                                             | Test DB                   |
| Admin publie image approuvée                   | Bucket public accessible ; EXIF absent          | Test réel                 |
| Unpublish                                      | Copie publique retirée, original privé conservé | Test réel                 |
| Archive média utilisé                          | 409                                             | SQL test                  |
| Cleanup staging expiré                         | Nettoyage ciblé, original non touché            | Test réel                 |
| Branch Preview et Production                   | Aucun fichier/schéma Production modifié         | Listage Neon              |

## 9. Conditions de clôture et GO/NO-GO

- Auth B02 et le titulaire admin approuvés ; sinon pas de vrai parcours UI avec session.
- Credential scoped et connexion PostgreSQL dev isolés et renouvelables.
- Tests sur fichiers **synthétiques** via Preview, y compris import et accès GET privés.
- Quarantaine, dépollution PDF et politique de conservation approuvées avant documents réels.
- Contrôles de sécurité et accessibilité de la médiathèque validés.
- Restauration Neon : restaurer PostgreSQL **ne restaure pas automatiquement Object Storage** ; prévoir inventaire/plan de restauration conjoint.
- Pas de fusion sur `main`, de création de buckets Production ou de changement DNS sans approbation.

**B04-01..B04-10 ne sont clos qu'après les preuves réelles, pas seulement après le code et la CI.**
