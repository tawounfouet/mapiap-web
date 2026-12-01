# REM-10 - Redesign des cartes Signature de la page Cabinet

**Portée :** composant `BrandPillarsSection` uniquement.  
**Branche :** `feat/cabinet-pillars-cards-redesign`  
**Base :** `feat/cabinet-yves-tchamo-profile` (PR #45, non fusionnée).

## Demande et constat

Sur la capture de la page `/cabinet` fournie le 30 novembre 2026, les trois cartes « Expertise », « Innovation », « Performance » présentent une bordure supérieure turquoise continue jugée trop visible. La source est la combinaison des classes `border-t-brand-teal` et `border-t-2` dans `src/components/sections/brand-pillars-section.tsx`.

## Décisions de design

- Supprimer complètement la bande horizontale colorée ; utiliser une bordure neutre et uniforme sur les quatre côtés.
- Rehausser les cartes avec une forme `rounded-2xl`, une ombre très douce et une élévation discrète au survol, désactivée en mode `prefers-reduced-motion`.
- Utiliser la couleur de marque sur les pictogrammes uniquement, dans un carré arrondi à fond turquoise pâle et à contraste renforcé.
- Améliorer la lisibilité : titre de carte agrandi, descriptions aérées, espacement horizontal et vertical plus ample.
- Conserver les trois formulations éditoriales à l'identique, sans créer de nouveau contenu métier et sans introduire de clic artificiel sur des cartes non interactives.
- Conserver une grille responsive sur une colonne mobile et trois colonnes dès la tablette, sans débordement horizontal.

## Tests attendus

- [ ] Les trois cartes et leurs textes sont présents.
- [ ] Absence de `border-t-2` / `border-t-brand-teal` et présence d'une bordure supérieure neutre de 1 px.
- [ ] Aucune régression responsive aux largeurs 320, 390, 768, 1024 et 1440 px.
- [ ] Reprendre les deux baselines visuelles Cabinet (390 et 1440 px) après revue du résultat.
- [ ] Contrôles Prettier, ESLint, TypeScript, unitaires, build et Playwright sur le dernier SHA.

## Gouvernance

Cette modification reste une proposition esthétique à valider en recette. Elle ne modifie ni les formulations client, ni les droits du portrait, ni les blocages de publication R1. Ne pas fusionner `main` ni promouvoir un domaine de production automatiquement.

## Preuves techniques

- Workflow temporaire de formatage et de régénération des captures : https://github.com/tawounfouet/mapiap-web/actions/runs/46386432693 (SUCCESS).
- Les deux captures `cabinet-mobile-390.png` et `cabinet-desktop-1440.png` ont été reconstruites après modification des cartes dans le même environnement Chromium Linux que la CI.
- Qualification officielle du commit final : à consigner après le passage des tests.
