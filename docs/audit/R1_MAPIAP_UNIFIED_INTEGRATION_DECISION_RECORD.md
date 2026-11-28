# MAPIAP - R1 Unified Integration - Journal d'intégration et décision

**Date** : 2026-11-28  
**Objectif** : rétablir une prévisualisation unique R1 pour Accueil, Cabinet, Expertises et Contact.  
**Statut** : candidat technique pour recette, validation client NON PRONONCÉE, publication NO-GO.

## 1. Sources exactes

| Origine | Branche | SHA de référence | Rôle |
|---|---|---|---|
| PR [#39](https://github.com/tawounfouet/mapiap-web/pull/39) | `feat/rem-03-visual-consolidation` | `726f4eda090a244b2c97e54a540fbb85f98a4685` | Base R1 : Accueil, Cabinet, quatre pages d'Expertises et index, assets, tokens, snapshots |
| PR [#41](https://github.com/tawounfouet/mapiap-web/pull/41) | `feat/rem-07-contact-page-r1` | `ab7b27efddfb701de2dd423b671ca2454cb037ad` | Source des huit fichiers Contact, sécurité et tests |
| `main` (non fusionnée) | `main` | `5fae2d562adc888dcb86cd2602ab494153583027` au moment de la comparaison | Dossier de recette R1 de la PR #40 et baseline publiée |

**Branche d'intégration** : `integration/mapiap-r1-unified`, créée directement au SHA de la PR #39 ci-dessus. Il ne s'agit **ni** d'une fusion de #41 dans #39 **ni** d'une fusion dans `main`. Les sources #39 et #41 restent inchangées.

## 2. Stratégie et résolution du décalage

Une intégration sélective a reporté sur la branche issue de #39 les huit chemins modifiés par #41 :

1. `src/components/forms/contact-form.tsx`
2. `src/components/sections/contact-form-section.tsx`
3. `src/components/sections/contact-hero-section.tsx`
4. `src/content/contact.ts`
5. `src/features/contact/server/submit-contact.test.ts`
6. `src/features/contact/server/submit-contact.ts`
7. `tests/e2e/contact.spec.ts`
8. `docs/audit/REM_07_CONTACT_PAGE_R1_IMPLEMENTATION.md`

**Arbitrage visuel unique** sur `contact-hero-section.tsx` :
- remplace l'image externe de la PR #41 par `/media/home/hero.jpg`, asset local de la PR #39 ;
- utilise `Eyebrow` de `src/components/ui/eyebrow.tsx`, introduit par la PR #39 et déjà utilisé dans l'Accueil ;
- préserve les tokens bleu nuit, turquoise et le traitement de l'overlay R1.

Le reste des fichiers Contact est repris à l'identique depuis #41. Les fichiers d'Accueil, Cabinet, Expertises, leurs contenus métier, leurs images et leurs captures existantes ne sont pas modifiés dans ce lot.

**Preuve de l'absence de régression structurelle sur la source #39** : comparaison GitHub `feat/rem-03-visual-consolidation...integration/mapiap-r1-unified` avant création de cette note : `ahead_by=8`, `behind_by=0`, exactement les huit chemins listés ci-dessus. Aucun conflit de fichier n'a exigé une suppression ou la réécriture des travaux Expertises.

## 3. Qualification technique

La version est soumise à une PR **draft** vers `main` uniquement pour exécuter les contrôles de CI, sans autoriser sa fusion.

| Contrôle | État au moment de la création du document | Preuve attendue |
|---|---|---|
| Format / ESLint / TypeScript | PENDING | Workflow sur SHA final |
| Tests unitaires | PENDING | Nombre de tests et résultat sur SHA final |
| Playwright Chromium / Firefox / WebKit | PENDING | Nombre de tests et résultat sur SHA final |
| Captures visuelles Accueil / Cabinet | PENDING | Baselines et non-régression |
| Parcours Contact avec formulaire invalide / webhook absent | PENDING | Assertions Playwright et Vitest |
| Build Next.js | PENDING | Workflow et logs |
| Déploiement Vercel Preview | PENDING | URL et SHA identiques au candidat |
| Revue humaine des quatre familles de pages | NOT_REVIEWED | Captures et PV de recette |

**Ne pas remplacer PENDING par PASS sans résultat vérifiable.**

## 4. Gouvernance et gates

- **G0 / base technique** : les tests historiques de #39 et #41 ne suffisent pas à qualifier automatiquement la branche unifiée.
- **GO recette** : envisageable uniquement après CI complète et preview Vercel du SHA exact.
- **GO métier / Yves TCHAMO** : NON PRONONCÉ.
- **GO publication** : **NO-GO**, soumis aux 13 contrôles RC-001 à RC-013 et au rapport `release:check` strict.
- **Données métier** : quatre pôles, textes institutionnels, qualifications professionnelles, identité visuelle et droit du portrait restent soumis aux validations déjà enregistrées en R1.
- **Formulaire** : webhook, destinataire de réception, preuve de remise, limitation de débit partagée et conformité confidentialité restent à valider. Un HTTP 2xx du webhook ne prouve pas une remise en boîte de réception.
- **Actualités** : aucun faux article publié. L'état vide reste la référence tant qu'Yves n'a pas approuvé des publications.
- **Dossier de recette #40** : conservé dans `main`, non importé automatiquement dans cette branche. Les validations initiales ne deviennent pas des approbations par effet d'intégration.
- **Publication et secrets** : aucun secret ajouté au dépôt et aucune action de promotion vers le domaine officiel.

## 5. Liens de suivi

- [PR #39](https://github.com/tawounfouet/mapiap-web/pull/39) : refonte R1
- [PR #41](https://github.com/tawounfouet/mapiap-web/pull/41) : Contact REM-07
- [Issue #28](https://github.com/tawounfouet/mapiap-web/issues/28) : risques et contrôles formulaire
- [Issue #33](https://github.com/tawounfouet/mapiap-web/issues/33) : release gate final
- Le numéro de PR d'intégration, le SHA final qualifié, les décomptes de tests et l'URL Vercel sont enregistrés dans la description de la PR et ses commentaires, après observation effective.

## Décision de ce journal

**Integration technique effectuée, contrôle automatisé et recette à prouver.** Aucune décision client enregistrée par déduction. Maintenir les PRs de travail en draft et `main` non modifiée.
