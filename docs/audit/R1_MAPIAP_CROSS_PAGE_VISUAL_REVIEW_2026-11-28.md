# MAPIAP - R1 - Revue visuelle transversale

**Date :** 2026-11-28  
**Support :** [PR #42 - R1 unifié](https://github.com/tawounfouet/mapiap-web/pull/42)  
**Branche :** `integration/mapiap-r1-unified`  
**Statut :** qualification visuelle automatique + revue partielle des références, **pas** de validation client ni GO publication.

## 1. Objet

Vérifier que les cinq rubriques du site partagent un même système graphique et fonctionnent en desktop et mobile, en couvrant également une fiche Expertise et un article de démonstration.

Les textes, titres réglementés, droits du portrait, palette de marque, contenu éditorial définitif et livraison réelle des demandes de contact **restent soumis à une validation explicite d'Yves TCHAMO**.

## 2. Matrice de couverture

- **Accueil `/`** : captures 390 et 1440 px. Hero, navigation, cartes Expertises, CTA, état vide des actualités.
- **Cabinet `/cabinet`** : captures 390 et 1440 px. Hero, présentation, piliers, dirigeant et placeholder portrait.
- **Expertises `/expertises`** : captures 390 et 1440 px. Quatre offres, images, liens et grilles.
- **Actualités `/actualites`** : captures 390 et 1440 px. Trois articles de démonstration marqués, images et sources.
- **Contact `/contact`** : captures 390 et 1440 px. Formulaire, messages, panneau latéral, confidentialité.
- **Détail Expertise `/expertises/consolidation-comptes-groupe`** : captures 390 et 1440 px. Fil d'Ariane, texte, navigation de prestations.
- **Fiche de démonstration `/actualites/demo-ifrs18-etats-financiers`** : captures 390 et 1440 px. Marquage démo, fiche lisible, références et crédit image.

**14 captures automatiques** réalisées par le nouveau test `tests/e2e/r1-visual-review.spec.ts` sur Chromium. Les vérifications fonctionnelles existantes continuent de couvrir Firefox et WebKit.

Contrôles supplémentaires : menu mobile (liens vers les cinq rubriques, Escape, focus et transition vers Actualités), formulaire Contact à 320 px, noindex des contenus démo, unité typographique `Plus Jakarta Sans`, absence de débordement horizontal et présence d'un H1 unique. Le test relève la hauteur de l'en-tête, les couleurs calculées et les ressources image signalées défaillantes.

## 3. Preuves et reproductibilité

Les captures de référence historiques **Accueil et Cabinet** de la PR #39 ont été ouvertes et inspectées. Elles montrent bien un langage commun : logo MAPIAP, bleu nuit, cyan, cartes claires, CTA turquoise, titres contrastés et navigation réduite sur mobile. Ce constat est limité à ces références stockées dans GitHub.

La nouvelle CI ajoute des captures complètes pour **toutes les pages couvertes**, stockées dans l'artefact GitHub Actions `mapiap-r1-visual-evidence` pendant 14 jours. La configuration d'archivage est ajoutée au workflow `Frontend CI` avec `actions/upload-artifact` épinglé à `ea165f8d65b6e75b540449e92b4886f43607fa02`.

Les [14 captures du run initial #273](https://github.com/tawounfouet/mapiap-web/actions/runs/46119113448/artifacts/15252669093) ont été **ouvertes et examinées**. Les pages Cabinet, Expertises, Actualités, Contact et les deux fiches de détail ne présentent pas de débordement manifeste, et les photos des articles de démonstration sont bien visibles dans les prises de vue. Ces observations ne remplacent pas la validation d'Yves.

**Anomalie de preuve VIS-09 :** les captures initiales de l'Accueil ont montré le lien d'évitement et l'en-tête décalés lors de la capture après un défilement automatique, contrairement aux baselines historiques intactes. Un premier correctif de retour en haut s'est avéré insuffisant (CI #280 : quatre assertions de scrollY non nul après défilement). La stratégie a donc été revue pour **charger les images en mode eager sans jamais faire défiler la page**, puis retirer le focus avant la capture. La qualité des nouvelles prises de vue doit être vérifiée dans l'artefact du run final avant de considérer cette réserve levée. L'interface de production n'a pas été modifiée pour masquer ce défaut de capture.

Un test automatisé réussi et une revue de captures internes ne constituent toujours **pas** un accord esthétique, métier ou juridique du client.

## 4. Constats et décisions de revue

**R1-VIS-01 - Cohérence structurelle :** la navigation, les polices et les tokens proviennent de composants partagés dans la branche unifiée. Les différences de hauteur des bandeaux Accueil et Cabinet sont conservées comme variantes de hiérarchie. Les pages Actualités et Contact reprennent une composition de hero commune.

**R1-VIS-02 - Contraste des petits textes turquoise : À CORRIGER.** Sur blanc `#ffffff`, le `text-brand-teal` provisoire `#07a0a1` présente un ratio calculé de **3,21:1** ; ce ratio est insuffisant pour les textes normaux au seuil WCAG AA de 4,5:1. Le jeton existant `#075b65` présente **7,80:1** sur blanc. Traiter les usages textuels séparément des aplats de marque. [Issue #43](https://github.com/tawounfouet/mapiap-web/issues/43). Ne pas altérer le logo sans le master validé.

**R1-VIS-03 - Photos de démonstration : À CONFIRMER.** Les images de l'Accueil et du Cabinet sont des actifs de la branche R1. Les illustrations d'Actualités viennent d'Unsplash : leurs liens, droits, crédits, rendu en mobile et téléchargement réel doivent être revus dans les captures et sur le navigateur du destinataire. Une ressource distante peut échouer malgré un build réussi.

**R1-VIS-04 - Contact : PENDING MÉTIER.** L'interface et les états d'envoi disposent de tests, mais `CONTACT_WEBHOOK_URL`, le destinataire, la remise réelle en boîte, le mécanisme de débit partagé et la confidentialité ne sont pas prouvés. Ne pas déduire une réception d'une réponse HTTP du webhook.

**R1-VIS-05 - Actualités : DÉMO UNIQUEMENT.** Trois fiches sont visibles en Preview, chacune porte un marquage démo et `noindex`. Les articles approuvés restent à zéro ; pas de publication fictive dans l'Accueil ni dans le sitemap de production.

**R1-VIS-06 - Portrait et mentions professionnelles : PENDING CLIENT.** La fiche Cabinet affiche encore un placeholder `YT` et les titres professionnels attendent les preuves et formulations validées. Aucun remplacement n'est autorisé par cette revue.

**R1-VIS-07 - Logs Next.js : À INVESTIGUER.** `NoFallbackError` subsiste dans des tests de routes inconnues. Le suivi existant reste [issue #38](https://github.com/tawounfouet/mapiap-web/issues/38). Le résultat d'un run vert ne prouve pas sa disparition.

**R1-VIS-08 - Navigation mobile : TEST AJUSTÉ.** Une assertion ambiguë sélectionnait à la fois le lien `Contact` et le CTA `Nous contacter`. Le sélecteur de test a été précisé avec `exact: true`, sans changer l'interface.

## 5. Contrôles de clôture

- [ ] Vérifier la dernière CI sur le SHA final de la PR #42 et conserver son URL et ses décomptes.
- [ ] Examiner les 14 captures issues de ce SHA, avec preuves de lecture manuelle, sans masquer les réserves.
- [ ] Faire vérifier les images Unsplash sur la prévisualisation accessible, y compris les détails et les crédits.
- [ ] Corriger le contraste texte identifé dans l'issue #43 et réactualiser les snapshots affectés.
- [ ] Organiser la recette client avec Yves et enregistrer son GO, ses réserves ou son NO-GO.
- [ ] Ne fusionner `main` ni promouvoir un domaine officiel avant les validations RC-001 à RC-013.

**Décision à la date du document : GO pour poursuivre la recette R1. NO-GO publication officielle.** Les décisions non validées demeurent NON VALIDÉES.
