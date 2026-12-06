# B00 - Matrice des environnements, contrôles et release gates

Date : 2026-12-06. Cette matrice documente la cible et l'inventaire, **pas** des connexions déjà configurées.

| Environnement MAPIAP | Vercel                          | Branche Git     | Branche Neon                          | Object Storage                 | Resend                        | Politique                                  |
| -------------------- | ------------------------------- | --------------- | ------------------------------------- | ------------------------------ | ----------------------------- | ------------------------------------------ |
| Local                | localhost (machine développeur) | branches feat/* | development                           | bucket dev isolé à créer       | clé de test à définir         | jeu synthétique                            |
| Preview              | Preview Vercel à qualifier      | PR/preview      | staging-preview (ou branche éphémère) | média de preview isolé à créer | domaine/clé de test à définir | données synthétiques                       |
| Production           | Projet Vercel à vérifier        | main après GO   | production                            | buckets prod à créer           | domaine validé à configurer   | données réelles seulement après validation |

Projet Neon : `red-surf-55645358`. Région : `aws-eu-central-1`.

## Garde-fous opératoires immédiats

- `production` n'est pas protégée nativement sur le forfait Neon : **ne jamais utiliser cette branche depuis les workflows de tests ou les Preview**.
- Aucune `DATABASE_URL` ni variable `RESEND_API_KEY` réelle ne doit être publiée en GitHub, dans un artefact CI ou dans une documentation.
- Établir des rôles SQL séparés pour les migrations et le runtime avant branchement de l'application.
- Procéder aux migrations sur `development`, puis qualifier une branche de Preview avant toute promotion.
- Avant déploiement, vérifier explicitement les branches effectivement résolues par les URL de connexion, sans exposer de secrets.
- Le stockage objet Neon reste à provisionner et qualifier : ne pas considérer les buckets présents.
- Ne pas activer un envoi Resend sans destination prouvée, DNS et consentement/mentions applicables.

## Registre RC existant

| Gate     | Situation après B00                   | Règle                                             |
| -------- | ------------------------------------- | ------------------------------------------------- |
| RC-001   | Domaine attendu `mapiap-conseils.com` | Vérifier routage DNS et hébergement effectifs     |
| RC-002   | Transport contact webhook existant    | Reste ouvert jusqu'à Contact Neon+Resend prouvé   |
| RC-007   | Coordonnées Contact                   | Validation écrite d'Yves                          |
| RC-010   | Tokens de marque encore provisoires   | Ne pas changer le design sans master approuvé     |
| RC-012   | Mentions réglementées                 | Doivent être vérifiées et approuvées              |
| RC-013   | Politique RGPD                        | Adapter aux flux Neon/Resend réels                |
| RC-CMS-* | Conditionnels au CMS distant          | Adapter au CMS Neon, sans affaiblir les contrôles |

Les autres gates restent présents et inchangés dans `release/production-inputs.json`.

## Recette minimale avant GO du premier backend

1. `development` possède des migrations versionnées et reproductibles sur base vide.
2. Identifiants secrets configurés par environnement, jamais côté client.
3. Tests d'isolation Preview/Production documentés.
4. Rôle runtime à privilège limité, aucun droit DDL.
5. Runbook de restauration essayé sur branche non-production.
6. Aucun changement de l'état de release sans preuve de réception effective ou validation client.

## Mise à jour du 2026-12-06

Auth et Object Storage ont été provisionnés **sur development uniquement**. Les buckets `mapiap-public-media` et `mapiap-private-documents` existent sur cette branche. Les lignes de la matrice ci-dessus décrivent encore les exigences d'isolation applicative et les destinations à relier dans Vercel. Aucun compte de production ou bucket de production n'a été configuré.
