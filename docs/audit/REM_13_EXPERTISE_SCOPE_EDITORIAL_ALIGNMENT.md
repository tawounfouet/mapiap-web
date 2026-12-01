# REM-13 - Alignement des pages Expertises sur la référence Fiscalité, juridique et social

**Date :** 30 novembre 2026  
**Base :** `feat/expertise-detail-photo-layout-r1` (PR #48)  
**Branche :** `feat/expertise-scope-card-alignment-r1`  
**Statut :** Implémentation de prévisualisation - revue visuelle cliente en attente.

## Retour utilisateur

Sur les captures de la prévisualisation, **Fiscalité, juridique et social** est déclarée « juste parfaite » : sa photo à gauche est bien proportionnée aux cartes à droite. Les trois autres pages montrent des paragraphes isolés et une photographie portrait nettement plus longue que leur contenu, ce qui crée un déséquilibre et des blancs importants.

## Décisions

1. **Ne pas changer la présentation de référence** Fiscalité, juridique et social : trois cartes (« Fiscalité », « Juridique », « Social »), un paragraphe conclusif libre et image portrait `lg:aspect-[4/5]`.
2. **Comptabilité TPE/PME** : trois cartes (comptabilité fiable, indicateurs, interlocuteur dédié), photo carrée desktop pour éviter le vide sous la colonne de texte.
3. **Consolidation** : trois cartes (périmètre, reporting, méthode reproductible), photo carrée desktop.
4. **Audit/évaluation** : deux cartes (analyse et sécurisation, prévisions et financement), photo recadrée au ratio `5/4` sur desktop, mieux proportionnée au contenu moins volumineux.
5. Les **textes professionnels restent exactement ceux de `src/content/expertises.ts`**, sans duplication dans le nouveau registre. Les intitulés de cartes sont des aides de lecture, soumises à validation éditoriale.
6. La photographie, le crédit, le cadrage mobile, les trois tags, les cartes associées et le CTA de contact restent présents.
7. Une présentation commune est maintenue par le même composant `ExpertiseDetailContentSection` et un registre typé `expertiseScopePresentation`.

## Traçabilité

| Expertise                              | Paragraphes source | Cartes thématiques | Photo desktop        |
| -------------------------------------- | -----------------: | -----------------: | -------------------- |
| Comptabilité TPE/PME                   |                  3 |                  3 | carré                |
| Consolidation de groupes               |                  3 |                  3 | carré                |
| Fiscalité / juridique / social         |                  4 |     3 + conclusion | portrait, inchangé   |
| Audit / évaluation / conseil financier |                  2 |                  2 | paysage modéré (5/4) |

Les photographies restent celles du registre `REM_12_EXPERTISE_SCOPE_IMAGES.md`. Aucune image, légende ou information professionnelle n'a été remplacée.

## Critères de recette

- [ ] Les quatre pages montrent leur contenu sous des cartes homogènes, avec le bon nombre de cartes et de titres.
- [ ] La page Fiscalité conserve ses trois cartes, sa conclusion libre et son ratio photo portrait.
- [ ] Le recadrage des trois autres photos réduit le déséquilibre vertical sans masquer les sujets importants.
- [ ] Aucune régression responsive : 320 / 390 / 768 / 1440 px.
- [ ] Tous les textes métiers, crédits, liens associés et CTA sont conservés.
- [ ] Prettier, ESLint, TypeScript, unitaires, build et Playwright sur le commit final.
- [ ] Validation esthétique par le client avant fusion des PR empilées et publication.

## État de la prévisualisation

- La version est disponible en prévisualisation Vercel.
- Aucun contenu métier ni asset photographique n'a été remplacé.
- Contrôles finaux à vérifier sur la CI du dernier commit.
