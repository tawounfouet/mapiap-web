# REM-11 - Aide à la saisie et complétion des pages légales MAPIAP

**Date :** 30/11/2026  
**Base :** `feat/cabinet-pillars-cards-redesign` (PR #46, PR #45 en amont)  
**Statut :** Implémentation de travail pour prévisualisation, **pas d'approbation juridique ni de GO publication**.

## Sources vérifiées

- Source MAPIAP : `src/config/site.ts` (identité juridique, SIREN, SIRET, siège, activité, gérant) et `src/app/(website)/mentions-legales/page.tsx` précédemment intégré.
- Formulaire : `src/components/forms/contact-form.tsx` et schéma Zod `src/features/contact/model/contact.ts`.
- Transmission : `src/features/contact/server/submit-contact.ts` (webhook HTTPS configurable ; pas d'acceptation définitive si le service manque).
- Mesure d'audience : `src/config/analytics.ts`, `src/features/analytics/client/consent.ts` et `src/app/api/analytics/route.ts`.
- Référentiel officiel de présentation des mentions : https://entreprendre.service-public.gouv.fr/vosdroits/F37351
- Référentiel officiel RGPD et information : https://www.cnil.fr/fr/informer-les-personnes et https://www.cnil.fr/fr/exemples-de-formulaire-de-collecte-de-donnees-caractere-personnel
- Référentiel officiel cookies et traceurs : https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi

Ces références servent à **structurer** les rubriques ; elles ne valident pas les faits d'entreprise encore absents.

## Formulaire

| Champ         | Exemple affiché                  | Aide persistante                                | Requis |
| ------------- | -------------------------------- | ----------------------------------------------- | ------ |
| Nom complet   | Ex. : Marie Dupont               | Identité du contact                             | Oui    |
| Email         | Ex. : marie.dupont@entreprise.fr | Adresse de réponse                              | Oui    |
| Organisation  | Ex. : Société ABC (facultatif)   | Précise le rôle facultatif                      | Non    |
| Téléphone     | Ex. : +33 6 00 00 00 00          | Indicatif pays                                  | Non    |
| Votre demande | Exemple de consolidation         | 20 caractères minimum, éviter données sensibles | Oui    |

Les labels natifs, `autocomplete`, `required`, `aria-describedby` et l'ajout conditionnel d'identifiants d'erreur sont maintenus. Les placeholders ne remplacent pas les labels.

## Mentions légales - RC-012

**Déjà renseigné :** société, forme, capital, RCS, SIREN, SIRET, siège, activité, code APE, gérant, domaine attendu.  
**À confirmer :** directeur de publication, coordonnées professionnelles publiques, hébergeur contractuel et ses coordonnées, organisme professionnel, inscription au tableau, titre(s) réglementé(s), modalités de propriété intellectuelle et crédits du portrait.

La présence de Vercel sur les URLs de prévisualisation ne prouve pas l'identité légale complète de l'hébergeur de production.

## Confidentialité - RC-013

La nouvelle page documente : responsable, données obligatoires et facultatives, finalités, base juridique à confirmer, fonctionnement réel du webhook, destinataires à confirmer, durée de conservation à déterminer, mesure d'audience désactivée par défaut, localStorage de consentement si module actif, droits et exercice par courrier au siège, transferts et sous-traitants à vérifier.

**Points bloquants :**

- [ ] Choisir et documenter le fondement juridique exact des demandes de contact.
- [ ] Valider la politique de durée de conservation.
- [ ] Identifier le destinataire du webhook et les habilitations d'accès.
- [ ] Confirmer hébergeur, localisation, sous-traitants, transfert éventuel hors EEE et garanties.
- [ ] Publier une adresse électronique professionnelle dédiée à la confidentialité, si retenue.
- [ ] Réviser les textes de l'ensemble des pages et recueillir l'approbation écrite d'Yves.
- [ ] Vérifier la concordance entre informations affichées et environnement de production.

L'indication `noindex` sur les pages juridiques est maintenue pour la prévisualisation, et RC-012 / RC-013 ne sont **pas clôturés**.

## Tests attendus

- [ ] Vérifier placeholding, instructions persistantes et association ARIA, y compris au moment d'une erreur.
- [ ] Vérifier les rubriques juridiques et les informations confirmées.
- [ ] Vérifier les liens et le rendu sans débordement à 320 / 390 / 768 / 1440 px.
- [ ] Format, lint, typecheck, unitaires, build et Playwright sur le SHA final.
- [ ] Recette juridique / conformité client avant toute publication.

## Preuve de formatage

- Workflow temporaire Prettier du 30/11/2026 : https://github.com/tawounfouet/mapiap-web/actions/runs/46387833569 (SUCCESS). Workflow retiré après exécution.
- Qualification CI standard à enregistrer ci-dessous sur le SHA définitif, sans modification de `main`.
