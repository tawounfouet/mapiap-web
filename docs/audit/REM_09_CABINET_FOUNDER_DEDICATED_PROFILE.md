# REM-09 - Parcours professionnel d'Yves TCHAMO

**Branche d'implémentation :** \`feat/cabinet-yves-tchamo-profile\`  
**Base :** \`integration/mapiap-r1-unified\`  
**Statut :** Implémentation de prévisualisation, **validation client en attente**. Pas de GO publication.

## Objectif

Relier la section « Direction » de \`/cabinet\` à une page éditoriale dédiée, \`/cabinet/yves-tchamo\`, sans transformer la page institutionnelle en CV exhaustif et sans ajouter de nouvelle entrée au menu principal.

## Sources et périmètre

- \`CV_Yves TCHAMO YVT.docx\` et \`CV_Yves TCHAMO YVT v.pdf\` transmis par l'utilisateur le 30 novembre 2026.
- Version structurée \`CV_Yves_TCHAMO.md\` utilisée comme aide de relecture.
- Contenus existants \`src/content/cabinet.ts\` et \`src/content/expertises.ts\` de la R1.

Le contenu reprend les débuts de fonction A2CS (janvier 2026), NEXIA S&A (septembre 2022), In Extenso - Deloitte (décembre 2019), LHECC (octobre 2017) et les diplômes DEC 2024, DSCG 2018, DCG 2016. **Aucune fin de contrat ni période manquante n'est reconstituée.**

## Livrables

1. Un CTA explicite dans \`CabinetFounderSection\` vers \`/cabinet/yves-tchamo\`, configurable depuis la source de contenu.
2. Une page Next.js en six séquences : portrait, repères, expériences, expertises liées, diplômes et approche professionnelle, puis CTA contact.
3. Une source de contenu typée dans \`src/content/yves-tchamo.ts\`.
4. Tests de contenu et E2E sur le lien, la présence de la page, le \`noindex\` et les largeurs 320/390/768/1440 px.
5. Canonical via \`getCanonicalUrl\`, mais **pas d'ajout au sitemap public pour l'instant**.

## Gouvernance et protection

- Page accessible en Preview et liée depuis Cabinet, mais balisée \`robots: noindex, follow\` dans le code.
- **RC-004 :** Yves doit valider les formulations du parcours, la désignation du poste chez MAPIAP et les informations biographiques.
- **RC-011 :** preuve du droit de publication de la photographie requise. L'asset R1 déjà présent sous \`public/media/cabinet/portrait-yves-tchamo.jpg\` est réutilisé, sans que sa présence vaille autorisation de publication.
- **REM-06 :** vérifier distinctement l'utilisation publique des titres professionnels réglementés, notamment « commissaire aux comptes » dans le profil court existant.
- Aucun email personnel, numéro de téléphone privé, adresse de résidence ni faux lien LinkedIn n'est repris sur la nouvelle page.
- Aucune mise en production, fusion dans \`main\` ni déclaration de validation client ne résulte de ce lot.

## Critères d'acceptation

- [ ] Le clic depuis la section Direction de \`/cabinet\` conduit à \`/cabinet/yves-tchamo\`.
- [ ] Les expériences et diplômes sont affichés, sans dates de fin inventées.
- [ ] Les quatre cartes Expertise pointent vers des routes R1 existantes.
- [ ] Aucun débordement horizontal sur mobile, tablette et desktop.
- [ ] Tests unitaires, contrôles de format, lint, typecheck, build et tests E2E exécutés sur le SHA final.
- [ ] Validation éditoriale explicite d'Yves enregistrée.
- [ ] Titres professionnels et droits du portrait contrôlés et documentés.

**Décision :** GO pour revue technique et recette client sur Preview uniquement. Publication officielle et indexation : PENDING.
