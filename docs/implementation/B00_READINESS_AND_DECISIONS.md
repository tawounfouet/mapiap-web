# B00 - Readiness, decisions et périmètre d'implémentation MAPIAP

- Projet : MAPIAP Audit & Conseils
- Date d'ouverture : 2026-12-06
- Baseline GitHub : `main` @ `bf3668f9bffbcfdb96dce20800e61eb60b417bb2`
- Statut : EXÉCUTION TECHNIQUE EN COURS - AUCUN GO PRODUCTION
- Découpage de référence : `MAPIAP_BACKEND_ADMIN_AND_EMAIL_IMPLEMENTATION_PLAN.md` (hors dépôt au début de B00).
- Propriétaire métier des décisions : MAPIAP (validation requise). Responsable d'exécution technique : WebTech.

## Inventaire vérifié

| Domaine               | Existant sur main                                                  | Travail ciblé                                    |
| --------------------- | ------------------------------------------------------------------ | ------------------------------------------------ |
| Frontend              | Next.js 16.3.6, React 19.3.0, Zod 4.6.5                            | Conserver et étendre                             |
| Design                | `src/design-system/{tokens,typography,motion}.css`, `public/brand` | Réutilisation, RC-010 ouvert                     |
| Contact               | `src/features/contact/server/submit-contact.ts` (webhook HTTPS)    | Postgres + outbox + Resend                       |
| Editorial             | `ArticleRepository` local/CMS HTTP ; Draft Mode + revalidation     | Adapter Neon sans régression                     |
| Site public           | Accueil, Cabinet, Expertises, Actualités, Contact, pages légales   | URLs inchangées                                  |
| Qualité               | Vitest, Playwright, ESLint, TypeScript, release check              | Tests ajoutés par lot                            |
| Admin / Neon / Resend | Pas de backend intégré identifié sur main                          | À implémenter                                    |
| PR concurrente        | PR #41 : Contact REM-07                                            | Ne pas écraser les travaux ; rebaser après revue |

## Ressources Neon effectivement créées

- Projet **dédié** : `mapiap-backend`, identifiant `red-surf-55645358`
- Région : `aws-eu-central-1` (Francfort), PostgreSQL 17
- Branche par défaut : `production` (`br-purple-cloud-bg4w0dl1`)
- Branche de développement : `development` (`br-tiny-lab-bgnhrra9`)
- Branche de prévisualisation : `staging-preview` (`br-morning-waterfall-bgaag1y2`)
- Date : 2026-12-06
- Aucun mot de passe ni chaîne de connexion dans ce document.

**Limitation du plan Neon :** la protection native de branche a échoué avec la réponse de forfait « Protected branches aren't available on your current plan ». La branche `production` reste **non protégée au niveau fournisseur**. Interdiction contractuelle d'exécuter des migrations ou de brancher une Preview à `production` tant que cette limitation n'a pas été compensée et explicitement acceptée.

## Décisions de travail (non équivalentes à validation client)

| ID      | Direction technique                                                    | Statut                | Critère de validation                    |
| ------- | ---------------------------------------------------------------------- | --------------------- | ---------------------------------------- |
| B00-D01 | Projet Neon distinct d'AssoLedger                                      | Exécuté               | Projet et branches listés                |
| B00-D02 | Database en région EU / Francfort                                      | Exécuté techniquement | RGPD et sous-traitants à vérifier        |
| B00-D03 | Frontend public et admin dans le même Next.js                          | Proposé               | Contrôle d'accès serveur prouvé          |
| B00-D04 | Neon Auth sans rôle implicite et sans inscription libre                | Proposé               | Bootstrap admin approuvé, tests négatifs |
| B00-D05 | Admin publie, éditeur propose à relecture                              | Proposé               | Validation Yves                          |
| B00-D06 | Contact enregistré avec outbox atomique, puis email asynchrone         | Proposé               | Test de panne et idempotence             |
| B00-D07 | Stockage objet privé par défaut, promotion contrôlée vers public       | Proposé               | Tests MIME/quotas/accès                  |
| B00-D08 | Livraison Resend sans confondre envoi transactionnel et boîte pro      | Proposé               | Domaine et destinataire prouvés          |
| B00-D09 | Pages CMS limitées à des champs autorisés ; mentions légales protégées | Proposé               | Liste blanche validée                    |
| B00-D10 | Pas de migration automatique sur la branche production                 | Mesure obligatoire    | Audit CI/Vercel avant GO                 |

## Décisions et accès encore à confirmer

- [ ] Propriété et délégation Neon/Vercel/DNS/Resend sous contrôle du cabinet, MFA.
- [ ] Destinataire professionnel Contact et expéditeur Resend confirmés.
- [ ] Enregistrement DNS, SPF/DKIM/DMARC et coexistence avec la messagerie professionnelle.
- [ ] Rôles, premier administrateur, relecture et autorité de publication.
- [ ] Listes de types de fichiers, tailles maximales, droits, crédits, conservation, suppression.
- [ ] Scheduler outbox et stratégie de retry qualifiés (pas de promesse de fréquence non testée).
- [ ] Bases juridiques, durées, DPA, localisation des sous-traitants, flux transfrontaliers.
- [ ] Protection de production compensée (rôle migration distinct + approbation manuelle) ou upgrade Neon validé.
- [ ] Distinguer ressources publiques et données privées dans les futurs environnements de Preview.
- [ ] Relecture et fusion de PR #41 avant de modifier le module Contact commun.

## Règles immédiates de non-régression

1. Aucun changement de la page /contact, du design system ou des URLs publiques dans B00/B01.
2. Aucun secret, token, email réel ni donnée personnelle en dépôt ou logs.
3. Aucune migration destructive ou initialisation de données réelles.
4. Le statut READY Vercel, une CI verte et les maquettes Admin ne valent pas GO.
5. Conserver les gates `RC-001` à `RC-013` de `release/production-inputs.json`.

## État de sortie du lot

- [x] Baseline Git et PR concurrente identifiées.
- [x] Projet et branches Neon dédiés créés et répertoriés.
- [x] Limitation de protection identifiée et documentée.
- [ ] Préparation B00 entièrement validée par les acteurs métier et technique.
- [ ] Déploiement/raccordement applicatif autorisé (non encore acquis).

**À cette étape : B00 technique partiel, pas de déploiement.**

## Mise à jour du 2026-12-06 - Bootstrap de développement

- Neon Managed Auth (Better Auth) a été provisionné sur `development`, avec inscription publique désactivée, vérification email requise et révocation des sessions au reset du mot de passe.
- Buckets `mapiap-public-media` (`public_read`) et `mapiap-private-documents` (`private`) créés sur `development`, sans fichier réel.
- Cette opération ne vaut pas implémentation du back-office ou des uploads. Voir `B02_B04_DEV_RESOURCE_BOOTSTRAP.md` pour les contrôles et les tests restant à produire.
