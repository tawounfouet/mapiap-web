# REM-14 - Pages Accessibilité, Plan du site et robots.txt

Date : 30 novembre 2026  
Branche : \`feat/accessibilite-plan-site-robots-r1\`  
Base : \`feat/expertise-scope-card-alignment-r1\` (PR #49)  
Statut : implémentation en Preview, sans autorisation de production.

## Source fournie par le client : Digital Handicap

- \`accessibility.html\` : déclaration d'accessibilité avec en-tête et fil d'Ariane, état de conformité, résultats de tests, technologie, retour d'information et recours.
- \`policy.html\` : politique avec sommaire de fait par sections, collecte via formulaires, Matomo, droits présentés en cartes, sécurité, mises à jour.
- \`site_map.html\` : plan de site HTML réparti entre pages principales, services, espace membre, informations légales, puis un lien vers \`/sitemap.xml\`.
- \`robots.txt\` : directives \`Allow: /\`, \`Disallow: /admin/\`, \`Disallow: /auth/sign-in/\`, \`Disallow: /auth/sign-up/\` et \`Sitemap:\` vers le domaine de Digital Handicap.

**Ces sources servent de modèle de structure, pas de preuve concernant MAPIAP.**

## Réutilisation pour MAPIAP

| Digital Handicap             | MAPIAP                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Accessibilité                | \`/accessibilite\` : état d'audit non attesté, modalités de signalement et recours                                  |
| Politique de confidentialité | Page existante conservée, enrichie d'un sommaire et de cartes des droits, sans affirmer Matomo ni une durée de 1 an |
| Plan du site HTML            | \`/plan-du-site\` : pages réelles, quatre expertises et pages juridiques                                            |
| Plan du site XML             | \`src/app/sitemap.ts\` déjà présent, ajout de \`/plan-du-site\` pour la production uniquement                       |
| robots.txt                   | \`src/app/robots.ts\` existant, généré par Next.js et servi en \`/robots.txt\`                                      |
| Admin / espace membre        | Non repris : ces pages ne sont pas présentes dans MAPIAP                                                            |

### robots.txt : règles

- Aucune nouvelle ressource \`public/robots.txt\`, afin d'éviter une collision avec la route metadata Next.js existante.
- Prévisualisation Vercel ou absence de \`NEXT_PUBLIC_SITE_URL\` : \`User-agent: *\` et \`Disallow: /\` ; pas de sitemap public.
- Production avec \`NEXT_PUBLIC_SITE_URL\` : \`Allow: /\`, \`Disallow: /api/\`, champ \`Sitemap\` vers \`/sitemap.xml\` et \`Host\` configuré.
- Le HTML généré utilise la même règle de non-indexation pour ne pas rendre indexable une Preview même si une URL canonique est renseignée.
- Les pages provisoires Mentions légales / Confidentialité / Accessibilité restent \`noindex\` jusqu'aux validations de publication. Les pages \`noindex\` ne sont pas bloquées dans \`robots.txt\` en production : le robot doit pouvoir lire la balise noindex.

### Accessibilité

La page Digital Handicap annonce 100 % de conformité RGAA, un audit interne, une date et des outils utilisés. **Aucune de ces affirmations n'est reprise chez MAPIAP sans audit.** La page MAPIAP porte le blocage RC-014 ; il faut réaliser et documenter une évaluation RGAA adéquate pour finaliser la déclaration officielle.

Référentiel :

- https://accessibilite.numerique.gouv.fr/obligations/declaration-accessibilite/
- https://accessibilite.numerique.gouv.fr/obligations/mentions-et-pages-obligatoires/
- https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence
- https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots

### Points de validation avant publication

- [ ] RC-014 : déterminer les obligations applicables à MAPIAP ; réaliser un audit approprié, identifier les pages testées et les technologies d'assistance, consigner le statut, la date et les résultats.
- [ ] RC-013 : conserver les vérifications RGPD (destinataires, durée de conservation, base juridique, traceurs et coordonnées).
- [ ] RC-012 : finaliser les mentions légales et les informations du prestataire d'hébergement.
- [ ] Confirmer l'adresse de contact publique appropriée aux signalements d'accessibilité et aux demandes de droits.
- [ ] Configurer \`NEXT_PUBLIC_SITE_URL\` uniquement vers le domaine canonique retenu.
- [ ] Vérifier \`GET /robots.txt\` et \`GET /sitemap.xml\` en Preview et en production.
- [ ] Vérifier les liens de pied de page et les pages sur mobile et desktop.
- [ ] Exécuter formatage, lint, TypeScript, unitaires, build et Playwright sur le SHA final.

Les publications légales de Digital Handicap, leurs adresses email et leurs paramètres Matomo ou cookies ne sont pas des décisions MAPIAP et ne sont pas réutilisés.

## Prévisualisation de recette

- Déploiement Vercel correspondant au lot : https://mapiap-5gfoqdjmd-thomas-awounfouets-projects.vercel.app/ (READY, branche d'intégration non fusionnée).
- Routes à vérifier : `/accessibilite`, `/plan-du-site`, `/politique-de-confidentialite`, `/robots.txt`, `/sitemap.xml`.
