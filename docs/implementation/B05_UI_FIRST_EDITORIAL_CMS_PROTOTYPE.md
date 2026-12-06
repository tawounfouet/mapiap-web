# MAPIAP - B05 UI-first : prototype interactif du CMS éditorial

**Projet :** MAPIAP Audit & Conseils  
**Prestataire :** WebTech Solutions  
**Date :** 6 décembre 2026  
**Statut :** prototype de recette UX, non connecté, sans GO production  
**Branche Git :** `feat/mapiap-b05-editorial-ui-first`  
**Branche parente :** `feat/mapiap-b04-neon-object-storage`

## 1. Décision de séquencement

Le chantier B00-B04 reste en attente de sa recette complète et de sa fusion. Sur demande, MAPIAP peut examiner en priorité les **interfaces** du CMS B05, sans déployer de nouvelles ressources Neon, sans comptes clients et sans envoi Resend.

Les validations manquantes B00-B04 ne sont pas levées par cette démonstration.

### Ce que fait le prototype

- Tableau de bord éditorial : indicateurs simulés et articles récents.
- Bibliothèque d'actualités : liste filtrable et recherche.
- Création et modification locale d'un brouillon : titre, chapô, corps, catégorie, slug.
- Choix d'un média parmi des vignettes générées en CSS (pas d'import de fichiers).
- Prévisualisation éditoriale fidèle à la hiérarchie attendue.
- Workflow simulé : brouillon -> relecture -> validé -> publication fictive.
- Sélecteur de rôle pour démontrer la différence administrateur / éditeur / lecteur.
- États vides, contrôles et retours utilisateur, sans écritures réseau.

### Ce que ne fait PAS le prototype

- Aucun appel à Neon PostgreSQL, Neon Auth ou Neon Object Storage.
- Aucun stockage persistant ; recharger la page réinitialise tous les exemples.
- Aucun article réellement publié ; aucune modification de `/actualites`.
- Aucun upload, URL signée, validation de licence, ni traitement de PDF.
- Aucun utilisateur ou permission backend créé.
- Aucune notification, email, webhook ou tâche de fond.
- Aucun changement des `RC-*` ni du statut de publication du site.

## 2. Accès et sécurité du prototype

**Route :** `/demo/b05`.

La route est rendue uniquement lorsque :

- l'application tourne localement en `NODE_ENV=development` ; ou
- l'application tourne sur Vercel Preview avec `VERCEL_ENV=preview`.

En environnement de production, elle renvoie `404`. Sa metadata spécifie `noindex`, `nofollow` et `nocache`.

Les données sont entièrement synthétiques et jamais synchronisées. Ce prototype est **public sur une éventuelle URL Preview**, contrairement aux vrais écrans `/admin`. Il ne doit donc recevoir aucune donnée personnelle, information de dossier, document client ou secret.

**Attention :** la simulation visuelle du rôle ne constitue pas un contrôle RBAC. Seul B02 fournira la preuve réelle via serveur + Neon Auth.

## 3. Architecture d'information cible

```text
Administration MAPIAP
├── Vue d'ensemble
│   ├── Résumé du volume éditorial
│   ├── À relire
│   └── Dernières modifications
├── Actualités
│   ├── Tous les articles
│   │   ├── Recherche
│   │   ├── Filtres
│   │   └── Actions par statut
│   ├── Nouvel article
│   ├── Modifier
│   ├── Prévisualiser
│   └── Envoyer en relecture
├── Médiathèque
│   └── Choisir un visuel autorisé
└── Publication
    ├── Valider
    ├── Publier
    └── Dépublier [hors prototype, à cadrer]
```

Le shell protégé `src/app/admin/(protected)/layout.tsx` restera la source d'identité visuelle et de navigation pour la version réelle. Le prototype reprend les couleurs et les primitives existantes (`Card`, `Button`) mais possède un shell séparé pour éviter de contourner `getAdminAccess`.

## 4. Parcours par rôle

| Action                         | Administrateur        | Éditeur | Lecteur |
| ------------------------------ | --------------------- | ------- | ------- |
| Voir les articles              | Oui                   | Oui     | Oui     |
| Rechercher et filtrer          | Oui                   | Oui     | Oui     |
| Prévisualiser                  | Oui                   | Oui     | Oui     |
| Créer et modifier un brouillon | Oui                   | Oui     | Non     |
| Soumettre en relecture         | Oui                   | Oui     | Non     |
| Valider une relecture          | Oui                   | Non     | Non     |
| Simuler une publication        | Oui                   | Non     | Non     |
| Publier réellement             | Non dans le prototype | Non     | Non     |

Les rôles du prototype restent des **personas UX**. Ils ne doivent pas être considérés comme la matrice RBAC B02 définitive tant qu'Yves ne l'a pas approuvée.

## 5. Règles des états éditoriaux

```text
DRAFT (brouillon)
     |
     v
REVIEW (en relecture)
     |
     v
APPROVED (validé)
     |
     v
PUBLISHED (simulation exclusivement)
```

Les transitions sont uniquement en mémoire React. Avant toute future intégration au backend, il faudra cadrer : droits de publication, révisions et audit, rejet de relecture, slug unique, programmation, versionnement de l'article publié et politique de dépublication.

## 6. Recommandations UI/UX à faire valider

1. **Conserver la sidebar institutionnelle MAPIAP** (bleu nuit, accent turquoise, fond clair).
2. Séparer la **liste de gestion** de l'éditeur et de la prévisualisation.
3. Donner une place claire au statut de l'article et à la prochaine action.
4. Mettre les paramètres SEO et le visuel en colonne secondaire plutôt qu'au milieu du texte.
5. Afficher des messages de confirmation distincts de la véritable publication.
6. Prévoir le mobile avec navigation empilée et cartes adaptatives.
7. Utiliser un vrai contrôle de focus et de dialogue pour la sélection de médias dans la version connectée.
8. Ne pas considérer les valeurs de couleur actuelles comme le master officiel tant que RC-010 n'est pas clos.
9. Garder les contenus exemples totalement séparés de `src/content/actualites.ts` (qui reste vide sur publication réelle).

## 7. Critères de recette UX B05

| ID        | Scénario                               | Critère d'acceptation                        |
| --------- | -------------------------------------- | -------------------------------------------- |
| B05-UX-01 | Ouvrir `/demo/b05` local/Preview       | Interface accessible et bannière "prototype" |
| B05-UX-02 | Ouvrir en production                   | `404`                                        |
| B05-UX-03 | Parcourir tableau de bord et liste     | Navigation sans rechargement                 |
| B05-UX-04 | Rechercher un article                  | Filtres cohérents, état vide                 |
| B05-UX-05 | Créer un brouillon                     | Modification locale visible dans la liste    |
| B05-UX-06 | Soumettre en relecture                 | Statut `review` simulé                       |
| B05-UX-07 | Tester le rôle Lecteur                 | Actions d'écriture désactivées               |
| B05-UX-08 | Tester le rôle Éditeur                 | Publication/validation indisponibles         |
| B05-UX-09 | Tester le rôle Admin                   | Validation puis publication locale           |
| B05-UX-10 | Choisir un visuel fictif               | Vignette dans l'aperçu                       |
| B05-UX-11 | Recharger la page                      | Retour aux données synthétiques initiales    |
| B05-UX-12 | Inspecter le site public `/actualites` | Aucun contenu fictif ajouté                  |
| B05-UX-13 | Vérifier mobile et clavier             | Navigation exploitable, contraste et labels  |
| B05-UX-14 | Contrôler les réseaux navigateur       | Aucune requête Neon/Resend/Storage           |
| B05-UX-15 | Contrôler les logs                     | Aucun secret ou message client               |

**Statut :** ces scénarios sont la recette **à exécuter**. Ils ne sont pas présumés validés au seul motif que la route compile.

## 8. Réutilisation pour le B05 connecté

Le passage à une version réelle se fera sans recréer la direction artistique :

- remplacer les fixtures par une couche `ArticleRepository` persistante ou un adaptateur PostgreSQL ;
- intégrer la vue `/admin/actualites` au layout protégé, avec `getAdminAccess` ;
- relier le sélecteur au service B04 après contrôle des droits et des médias publiables ;
- implémenter les commandes versionnées `saveDraft`, `submitReview`, `approve`, `publish`, `unpublish` ;
- vérifier les permissions côté serveur et dans la base avant chaque mutation ;
- préserver Preview/Draft Mode et la revalidation Next.js existantes ;
- requalifier le SEO, l'accessibilité et le retour arrière ;
- rapprocher la spécification avec `MAPIAP_ADMIN_CMS_AND_EDITORIAL_WORKFLOW_SPECIFICATION.md` et les décisions client.

**Aucune de ces intégrations n'est autorisée par la seule PR UI.** Elles dépendent de la recette B00-B04 et d'un GO d'intégration distinct.

## 9. Conditions de livraison et actions suivantes

1. Publier cette branche en **draft PR** empilée sur B04, sans merger.
2. Exécuter le pipeline GitHub Actions `pnpm check` et `pnpm test:e2e` au SHA final.
3. Corriger les défauts remontés par CI, sans déclencher de déploiement de production.
4. Utiliser localement `pnpm dev`, puis ouvrir `http://localhost:3000/demo/b05`.
5. Si Vercel Preview est disponible, vérifier que le déploiement est **READY au SHA exact** ; le quota de déploiement avait été atteint le 06/12.
6. Faire valider l'ergonomie par Yves (navigation, champs, statuts, rôles, médias, aperçu).
7. Formaliser les retours dans un backlog B05-UX. Ne reprendre B00-B04 que pour les prérequis que la recette rend nécessaires.

## 10. Décision

**GO pour démonstration UI locale / Preview uniquement.**  
**NO-GO pour publication réelle, branchement backend, fusion dans `main` ou validation de la release.**
