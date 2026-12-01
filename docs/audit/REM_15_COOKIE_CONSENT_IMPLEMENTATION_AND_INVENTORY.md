# REM-15 - Consentement, cookies et traceurs : implémentation et inventaire

**Projet :** MAPIAP - Audit & Conseils
**Date :** 30 novembre 2026
**Base :** branche feat/accessibilite-plan-site-robots-r1, PR #50
**Branche :** feat/rem15-cookie-consent-r1
**Statut :** Implémentation de recette, sans autorisation de production.

Ce document accompagne le plan de cadrage REM_15_MAPIAP_COOKIE_CONSENT_AND_TRACKERS_IMPLEMENTATION_PLAN.md transmis par le client. Le plan constitue la source de référence pour les phases REM-15.A à REM-15.H.

## 1. Décisions appliquées

- Aucune CMP externe ajoutée en R1 : extension du gestionnaire interne déjà intégré.
- Aucune bannière si le suivi facultatif n'est pas effectivement autorisé et configuré.
- Mode disabled conservé par défaut ; le suivi devient techniquement éligible seulement si trois conditions sont remplies : ANALYTICS_MODE=consent, ANALYTICS_RELEASE_APPROVED=true et ANALYTICS_WEBHOOK_URL valide.
- Les trois actions de premier niveau sont « Tout refuser », « Tout accepter » et « Personnaliser mes choix » ; le refus et l'acceptation ont le même style et nécessitent une seule action.
- Seule finalité facultative enregistrée : mesure d'audience (pages vues et Web Vitals). Pas de catégorie publicitaire ou tiers fictive.
- La catégorie essentielle n'est pas désactivable ; le stockage du choix est destiné à mémoriser la volonté du visiteur.
- Bouton « Gérer les cookies » dans le pied de page lorsque le dispositif est activé.
- Refus, retrait, expiration et absence de choix : aucune requête facultative émise par le code client.
- Aucun prestataire de mesure d'audience n'est présumé contractuellement approuvé.

## 2. Modèle de décision et migration

| Élément                            | Implémentation                                                              |
| ---------------------------------- | --------------------------------------------------------------------------- |
| Clé actuelle                       | mapiap.analytics-consent.v2 dans localStorage                               |
| Schéma                             | version 2 ; policyVersion, recordedAt, expiresAt, purposes.audience, action |
| Durée proposée                     | Six mois calendaires, avec fin de mois ajustée                              |
| Refus                              | Enregistré pour la même durée que l'acceptation                             |
| Ancien consentement                | mapiap.analytics-consent.v1 ignoré et retiré lors du prochain choix         |
| Chaîne inconnue / valeur corrompue | Ne vaut pas consentement                                                    |
| Horodatage futur / expiration      | Ne vaut pas consentement                                                    |
| Stockage indisponible              | Échec explicite, aucun suivi autorisé                                       |
| Synchronisation                    | Événements storage, notification dans l'onglet, retour de visibilité        |
| Revue périodique                   | Contrôle d'expiration chaque minute lorsque le module est actif             |
| Modification des finalités / texte | Nouvelle policyVersion requise                                              |

Le reçu local n'est pas une preuve centralisée et indépendante du consentement. Les décisions métier et les versions des textes doivent être conservées dans le dossier de gouvernance.

## 3. Inventaire de traceurs - état au 30/11/2026

**Périmètre inspecté :** fichiers du dépôt, API, React client, exemple d'environnement, liste des fichiers du projet, et réponse de la liste des variables Vercel (aucune variable de projet retournée dans le périmètre autorisé). Cela ne remplace pas un audit réseau et stockage en navigateur, et ne démontre pas l'absence de cookies imposés par l'hébergeur, les protections de Preview ou des intégrations externes.

| Élément                     | Observation dans le code                                   | Catégorie                     | Vérification encore requise                      |
| --------------------------- | ---------------------------------------------------------- | ----------------------------- | ------------------------------------------------ |
| mapiap.analytics-consent.v1 | Stockage hérité de accepted / declined                     | Préférence technique ancienne | Parcours d'utilisateurs existants                |
| mapiap.analytics-consent.v2 | Reçu local versionné après choix                           | Mémoire du choix              | Écriture et expiration réelles                   |
| /api/analytics              | Endpoint validant des événements avant un éventuel webhook | Statistiques facultatives     | Captures réseau avant/après les choix            |
| ANALYTICS_MODE              | disabled par défaut                                        | Configuration                 | Valeurs réelles sur les cibles                   |
| ANALYTICS_RELEASE_APPROVED  | Nouveau verrou, false par défaut                           | Gouvernance                   | Vérifier toute activation                        |
| ANALYTICS_WEBHOOK_URL       | Destinataire éventuel côté serveur                         | Prestataire non défini        | Nom, contrat, conservation, transferts et droits |
| Cookies Vercel / sécurité   | Non déterminés par le code applicatif examiné              | À qualifier                   | Inspection navigateur du domaine final           |
| Autres services tiers       | Aucun inventaire runtime exhaustif effectué                | À vérifier                    | Scripts, iframes, balises et requêtes            |

**Constat limité :** le code applicatif parcouru ne prouve pas l'activation d'un prestataire externe de statistiques. Ne pas confondre l'absence de configuration retournée par l'API Vercel avec l'absence vérifiée de tout traceur actif.

### Inventaire manuel indispensable - REM-15.A ouvert

Sur chaque environnement cible : vider cookies et stockages, inspecter Application > Cookies / Local Storage et Network avant choix, après « Tout refuser », après « Tout accepter », après personnalisation, après retrait, puis après un rechargement et une navigation entre pages. Relever les domaines, méthodes, identifiants, cookies, durées et captures probantes. Répéter après installation de chaque nouveau service.

## 4. UI, API et sécurité

Le module AnalyticsConsentBanner reste un bandeau inférieur, mobile-first, dans le design system MAPIAP. Il informe sur les technologies nécessaires et sur la finalité statistique. Les contrôles sont disponibles au clavier ; le choix détaillé expose une unique case facultative ; la politique de confidentialité est accessible sans imposer l'acceptation.

Le lien du pied de page ouvre directement les préférences et permet de retirer un accord. Le retrait empêche les futurs appels client ; il ne peut pas annuler rétroactivement une requête déjà transmise ni effacer des données conservées par un fournisseur externe.

Le runtime vérifie un reçu valide avant page_view ou web_vital et le transport revérifie l'accord avant sendBeacon ou fetch. La route serveur retourne 404 lorsque le mode, la validation de publication ou le webhook manque.

**Limite ouverte :** l'API publique ne peut pas vérifier l'existence d'un choix dans le localStorage du navigateur : des appels directs falsifiés restent théoriquement possibles. L'anti-abus, les journaux techniques et les garanties du prestataire restent à évaluer avant GO.

## 5. Tests et preuves

- Vitest : première visite, consentement, refus, choix personnalisé, expiration, fin de mois, version erronée, migration v1, stockage bloqué, synchronisation entre onglets, révocation, transport et configuration.
- Composant : symétrie des boutons, lien de confidentialité, refus, préférences détaillées, échec de stockage.
- Playwright dédié : première visite, absence d'événements avant choix, refus, acceptation, retrait, personnalisation, ancien choix ignoré, expiration, quatre tailles d'écran.
- Workflow analytics-consent-ci.yml : mode consent exclusivement en CI, URL fictive https://example.invalid/never-deliver et interception des requêtes vers /api/analytics. Aucun fournisseur réel activé par ce test.
- CI standard : mode disabled ; les scénarios explicitement liés au mode activé y sont volontairement ignorés.

## 6. Points de validation

| Gate                                          | Statut                              | Preuve attendue                                       |
| --------------------------------------------- | ----------------------------------- | ----------------------------------------------------- |
| REM-15.A - Inspection de traceurs réelle      | PENDING                             | Captures réseau et stockage Preview / Production      |
| REM-15.B - Prestataire, finalité et fondement | PENDING                             | Décision Yves / revue RGPD                            |
| REM-15.C - Modèle, expiration et migration    | IMPLÉMENTÉ, TESTS À QUALIFIER       | Vitest                                                |
| REM-15.D - UI, accessibilité et symétrie      | IMPLÉMENTÉ, RECETTE HUMAINE PENDING | Playwright, clavier, lecteur d'écran                  |
| REM-15.E - Blocage client et serveur          | IMPLÉMENTÉ, TESTS À QUALIFIER       | Réseau / tests transport                              |
| REM-15.F - Politique de confidentialité       | TEXTE DE TRAVAIL, RC-013 OUVERT     | Approbation d'Yves et prestataire                     |
| REM-15.G - Publication                        | NO-GO                               | CI finale + audit + revue juridique + décision client |
| REM-15.H - Autres finalités                   | NON PRÉVU EN R1                     | Nouveau cadrage nécessaire                            |

**NO-GO** tant que les fournisseurs, les durées, les conditions d'exemption éventuelle, les preuves réseau et l'information juridique ne sont pas validés. ANALYTICS_RELEASE_APPROVED doit rester false dans tous les environnements jusqu'à décision explicite. Aucun merge dans main ni activation en production ne résulte de cette implémentation.

## 7. Références publiques

- CNIL : https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi
- CNIL (FAQ actualisée) : https://cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/FAQ
- CNIL : https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/comment-mettre-mon-site-web-en-conformite
- CNIL : https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience

Les six mois retenus constituent une durée recommandée en première approche, non un délai universel fixé par la loi.

## 8. Qualification de la branche

Les résultats des contrôles unitaires, E2E et du workflow de consentement fictif seront consignés dans la PR #51. Les vérifications de production réelles restent ouvertes.

**Correctif de retrait sans stockage :** en cas de panne d'écriture après un accord antérieur, le suivi est bloqué immédiatement dans l'onglet courant et une tentative d'effacement du reçu est effectuée. La persistance entre visites reste conditionnée au bon fonctionnement du stockage, qui demeure un point de recette manuelle.

### Dernier contrôle de sécurité

Le blocage en mémoire d'une acceptation antérieure en cas d'échec d'enregistrement du retrait est intégré et testé. L'absence de stockage fiable reste une limite de persistance inter-visites et ne doit pas être présentée comme une révocation garantie chez un prestataire.
