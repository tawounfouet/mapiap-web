# MAPIAP R1 - Actualités - Maquette éditoriale et registre des sources

Date : 2026-11-28  
Branche : `integration/mapiap-r1-unified`  
PR de recette technique : [#42](https://github.com/tawounfouet/mapiap-web/pull/42)

## Objet et statut

Implémenter sur la même branche R1 une page Actualités avec trois exemples réalistes et illustrés, sans se substituer à la validation éditoriale d'Yves TCHAMO.

- **Règle constante** : `articles` dans `src/content/actualites.ts` reste vide. Aucune actualité du cabinet n'est publiée ou déclarée approuvée.
- **Fixtures séparées** : `src/content/actualites-demo.ts`, slugs préfixés `demo-`, `isDemo: true`, sources et crédits.
- **Affichage** : uniquement lorsque `VERCEL_ENV=preview` ou en environnement de développement/test explicitement activé. `VERCEL_ENV=production` force le refus, même si d'autres indicateurs sont renseignés.
- **SEO** : index et détail des démonstrations portent `noindex,nofollow` en prévisualisation ; aucune entrée de démonstration n'est issue du dépôt `listPublished` pour le sitemap.
- **Interface** : bandeau bleu nuit R1, cartes images, catégories, lecture, source externe, crédit image, liens de retour, et avertissement visible « Démonstration - article non publié par MAPIAP ».
- **Production** : conserve la page vide prévue dans REM-05 jusqu'à validation d'articles véritables. Il n'existe pas de paramètre URL public pour activer des démos.

## Sources des textes de démonstration

Les textes des exemples ont été rédigés spécifiquement pour cette maquette. Ils ne sont ni extraits ni reproduits de publications tierces, et ne constituent pas des conseils personnalisés.

1. `demo-facturation-electronique-2026` : [DGFiP - Facturation électronique](https://www.impots.gouv.fr/actualite/facturation-electronique). Sujet : obligations de réception à partir de septembre 2026, émission selon la taille de l'entreprise.
2. `demo-ifrs18-etats-financiers` : [IFRS Foundation - Primary Financial Statements](https://www.ifrs.org/projects/completed-projects/2024/primary-financial-statements/). Sujet : remplacement d'IAS 1 et application à partir de 2027.
3. `demo-rgpd-formulaire-contact` : [CNIL - Communiquer en ligne](https://www.cnil.fr/fr/rgpd-en-pratique-communiquer-en-ligne). Sujet : information lors de la collecte et traitement des données du formulaire.

## Sources des photographies

Images d'illustration provenant de la bibliothèque Unsplash standard et utilisées depuis le CDN `images.unsplash.com` autorisé par le projet. Licence de référence : [Unsplash License](https://unsplash.com/fr/licence). Ces photos ne documentent pas l'activité réelle du cabinet.

1. Photo : Jakub Żerdzicki, [bureau et graphiques financiers](https://unsplash.com/photos/office-desk-with-smartphone-and-financial-charts-heiYgqp0Tsk). URL CDN : `https://images.unsplash.com/photo-1707157284454-553ef0a4ed0d`.
2. Photo : Apex Virtual Education, [analyse de tableaux de bord](https://unsplash.com/photos/woman-working-on-laptop-with-charts-and-graphs-KNQUEQwTCY4). URL CDN : `https://images.unsplash.com/photo-1763038311036-6d18805537e5`.
3. Photo : Jakub Żerdzicki, [calculatrice et indicateurs](https://unsplash.com/photos/a-person-pointing-at-a-calculator-on-a-desk-eGI0aGwuE-A). URL CDN : `https://images.unsplash.com/photo-1713461983836-de0a45009424`.

La licence Unsplash autorise généralement l'usage des photos gratuites, y compris commercial, avec des restrictions additionnelles pour les droits à l'image et marques représentées. Les crédits et les URLs sources restent affichés dans les fiches de démonstration. Ne pas remplacer ces exemples par des photos sous licence Unsplash+ sans contrôle préalable.

## Qualification prévue et critères d'acceptation

- [ ] CI finale format, ESLint, TypeScript, unitaires, build et Playwright réussie sur SHA exact.
- [ ] Déploiement preview Vercel `READY` sur ce même SHA.
- [ ] Trois articles démo et trois liens vers les pages de détail fonctionnent à 390 et 1440 px.
- [ ] Les fiches montrent les crédits images, les références externes et le marquage démo.
- [ ] Les slugs historiques artificiels restent en 404.
- [ ] Le catalogue `articles` et le sitemap public ne contiennent aucun exemple.
- [ ] La production continue à afficher zéro article approuvé en l'absence de validations.

## Décisions métier NON VALIDÉES

- **Éditorial** : sujets, ligne éditoriale, contributeurs, titres et processus de validation d'Yves.
- **Design** : photos finales, traitements de marque, choix de mise en page et droits.
- **Publication** : aucune transformation automatique des fixtures en contenus approuvés.
- **Gates R1** : cette démonstration ne ferme aucune réserve de recette et n'autorise aucune publication en production.

**Décision à ce stade : GO d'expérimentation visuelle en preview, NO-GO publication d'articles.**
