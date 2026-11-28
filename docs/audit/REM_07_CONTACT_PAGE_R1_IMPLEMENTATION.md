# REM-07 - Contact R1 - Implémentation et préparation de recette

- **Projet :** MAPIAP Audit & Conseils
- **Issue :** [#28](https://github.com/tawounfouet/mapiap-web/issues/28)
- **Périmètre :** page Contact, formulaire et action serveur
- **Nature :** candidat technique, non validation client et non autorisation de publication
- **Décisions dépendantes :** RC-002, RC-007 et RC-013

## Changements proposés

1. Présentation de la page Contact harmonisée avec l'identité de travail MAPIAP : bannière bleu nuit, image existante et turquoise.
2. Formulaire responsive, champs obligatoires identifiables, retours d'erreur accessibles, focus sur le premier champ invalide, état d'envoi et lien vers la page de confidentialité.
3. Suppression de l'adresse de démonstration non confirmée dans la copie propre à la page Contact. Les coordonnées publiques restent à approuver par Yves.
4. Filtre honeypot exécuté avant la validation Zod. Une soumission automatisée avec champ caché rempli ne déclenche aucun webhook.
5. Destinataire configuré exclusivement par `CONTACT_WEBHOOK_URL` côté serveur. Les URLs invalides ou HTTP hors développement localhost sont refusées. Redirections interdites et timeout de huit secondes.
6. Aucun faux succès pour un formulaire valide si le transport est absent ou si le webhook échoue. Une réponse HTTP 2xx signifie seulement que le webhook a accepté la requête ; elle **ne prouve pas** la remise du message dans une boîte mail.
7. Tests unitaires de validation, honeypot, transport absent, URL invalide, succès HTTP 2xx, erreurs HTTP et échecs réseau ; E2E pour le formulaire, la navigation et le responsive.

## Contrat de transport

- Variable serveur : `CONTACT_WEBHOOK_URL`, jamais `NEXT_PUBLIC_*`.
- Méthode : `POST`, `Content-Type: application/json`.
- Corps : `{ source, submittedAt, contact: { fullName, email, organization?, phone?, message } }`.
- `privacyAccepted` est une validation d'interface ; il n'est pas transmis au webhook dans cette version.
- Webhook absent : `unavailable`. Réponse non-2xx, timeout ou erreur réseau : `error`.
- Aucun jeton ni donnée de contact dans les commits, preuves publiques ou journaux applicatifs.

## Vérification et preuves à réunir

- [ ] CI de la PR réussie sur SHA exact.
- [ ] Inspection visuelle desktop 1440 px, mobile 390 et 375 px ; capture et provenance.
- [ ] Destination de réception confirmée par Yves avec autorisation d'usage.
- [ ] Test E2E réel en preview vers une boîte de test autorisée, avec preuve de réception expurgée.
- [ ] Test d'échec de transport, délai dépassé et absence de faux message de succès.
- [ ] Mécanisme de limitation de fréquence adapté à l'architecture serverless (Vercel WAF ou stockage partagé) décidé, configuré et testé. **Le honeypot seul n'est pas un rate limiter.**
- [ ] Politique de confidentialité complétée et approuvée selon les flux effectivement déployés.
- [ ] Coordonnées publiques approuvées, preuves RC-002 / RC-007 consignées.

## Règles de release

- `main` reste protégée ; cette PR est isolée de la consolidation visuelle #39.
- Conserver `RC-002`, `RC-007`, `RC-013` bloqués tant que le transport, le destinataire, les mentions et les validations réelles ne sont pas prouvés.
- L'état `READY` de Vercel n'est pas une preuve de livraison.
- Pas de fusion anticipée pour satisfaire une démonstration. Pas de GO publication à ce stade.
