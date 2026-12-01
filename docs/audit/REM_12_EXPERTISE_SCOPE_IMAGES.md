# REM-12 - Images et refonte du bloc « Notre accompagnement »

**Date :** 30 novembre 2026  
**Base :** `feat/contact-help-legal-privacy-r1` (PR #47)  
**Statut :** Implémentation de prévisualisation - validation esthétique et vérification des crédits avant diffusion officielle.

## Objectifs

- Ajouter une photographie pertinente à gauche de « Notre accompagnement » dans les **quatre** pages d'expertise.
- Conserver les contenus métier issus du référentiel de Yves TCHAMO et ne pas modifier leur sens.
- Rééquilibrer le rythme éditorial : bandeau de valeur à droite, textes aérés, rubrique Fiscalité/Juridique/Social structurée sans réécriture, tags de lecture tirés des prestations décrites, cartes d'expertises associées harmonisées.
- Localiser les images en WebP pour éviter la dépendance à un serveur d'images tiers à chaque affichage.

## Photographies sélectionnées

| Expertise                    | Fichier local                                              | Photographe     | Source vérifiable                                                                      |
| ---------------------------- | ---------------------------------------------------------- | --------------- | -------------------------------------------------------------------------------------- |
| Comptabilité TPE/PME         | `public/media/expertises/comptabilite-accompagnement.webp` | Vlada Karpovich | https://www.pexels.com/photo/business-partners-having-a-meeting-at-the-office-7433874/ |
| Consolidation de groupe      | `public/media/expertises/consolidation-groupe.webp`        | Tiger Lily      | https://www.pexels.com/photo/two-people-holding-documents-7109240/                     |
| Fiscalité, juridique, social | `public/media/expertises/fiscalite-juridique-social.webp`  | AI25.Studio     | https://www.pexels.com/photo/a-man-and-a-woman-discussing-a-document-5816300/          |
| Audit, évaluation, conseil   | `public/media/expertises/audit-evaluation.webp`            | Mikhail Nilov   | https://www.pexels.com/photo/a-close-up-shot-of-people-reviewing-documents-8730981/    |

**Licence des quatre photos :** https://www.pexels.com/license/ - usage commercial en ligne et modification permis ; attribution facultative, mais conservée dans ce registre. Respecter les restrictions, notamment concernant l'utilisation de personnes identifiables pour laisser entendre qu'elles soutiennent le cabinet.

Ces photographies sont **illustratives** : leurs sujets ne sont ni présentés ni décrits comme collaborateurs, clients ou partenaires de MAPIAP. Sources, crédits et conditions sont à recontrôler au moment du lancement, pour le registre des actifs RC-010 / RC-012.

## Implémentation

- Un registre typé, unique et testable `src/content/expertise-scope-visuals.ts`.
- Une section responsive : titre + photo à gauche, accroche + paragraphes à droite ; ordre linéaire et accessible sur mobile.
- Images locales `next/image` en WebP, tailles adaptatives, descriptions accessibles, hauteur maîtrisée.
- Les titres métier déjà fournis sont maintenus. Les libellés de tags sont dérivés de ces contenus, à valider avec Yves.
- Pas de carrousel, pas d'animation excessive, pas de liens artificiels, pas de photo fictive ou générée.

## Contrôles de recette

- [ ] Les 4 fichiers WebP existent et sont servis sans erreur 404.
- [ ] Images originales et photographe/source/licence documentés.
- [ ] Photo affichée avec `naturalWidth > 0` sur les quatre pages.
- [ ] Aucun débordement à 320 / 390 / 768 / 1024 / 1440 px.
- [ ] Contraste et lisibilité des titres, blocs et liens associés.
- [ ] Aucune régression de navigation.
- [ ] Prettier, ESLint, TypeScript, unitaires, build et Playwright réussis sur le SHA final.
- [ ] Relecture éditoriale et esthétique par Yves / MAPIAP avant publication.

## Preuves de livraison des médias

- Import des photos et conversion en WebP : https://github.com/tawounfouet/mapiap-web/actions/runs/46390703345 - SUCCESS.
- Formatage des composants, tests et registre : https://github.com/tawounfouet/mapiap-web/actions/runs/46390821773 - SUCCESS.
- Assets vérifiés dans GitHub : `audit-evaluation.webp` (28 988 octets), `comptabilite-accompagnement.webp` (41 632 octets), `consolidation-groupe.webp` (39 718 octets), `fiscalite-juridique-social.webp` (60 932 octets).
- Ces images restent des photographies d'illustration provenant de Pexels : aucune personne n'est présentée comme employée ou cliente de MAPIAP.
