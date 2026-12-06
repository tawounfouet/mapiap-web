# B02/B04 - État du bootstrap Neon Auth et Object Storage (développement)

- Date : 2026-12-06
- Projet Neon : `mapiap-backend` / `red-surf-55645358`
- **Branche uniquement :** `development` / `br-tiny-lab-bgnhrra9`
- Statut : PROVISIONNEMENT TECHNIQUE - NON INTÉGRÉ À L'APPLICATION

## Neon Managed Auth

- Fournisseur : `better_auth`, schéma fournisseur `neon_auth`.
- Service provisionné sur la branche de développement uniquement.
- Inscription publique `disable_sign_up=true`.
- Vérification d'email requise.
- Révocation des sessions lors d'un reset de mot de passe activée.
- Aucun compte utilisateur ni rôle MAPIAP attribué par cette opération.
- Aucune route `/admin`, garde de session ni SDK Auth intégré au dépôt.

Neon Auth ne détermine pas automatiquement les droits métiers : prévoir la vérification des rôles `app_user_roles` côté serveur et des tests de refus 401/403. Ne pas modifier manuellement les tables internes `neon_auth`.

## Neon Object Storage

| Bucket sur development     | Accès         | Rôle                                                            |
| -------------------------- | ------------- | --------------------------------------------------------------- |
| `mapiap-public-media`      | `public_read` | Médias publics approuvés uniquement                             |
| `mapiap-private-documents` | `private`     | Documents réservés aux administrateurs et médias en préparation |

Buckets créés mais vides à cette étape. Aucun document du cabinet n'a été déposé. L'upload signé, la validation MIME et taille, les scans, la vérification d'autorisation, la promotion contrôlée et la purge restent **à implémenter** dans B04.

Aucun bucket contact-attachments : les pièces jointes du formulaire public sont hors périmètre P0.

## Contraintes et dépendances

- La branche `production` n'a reçu ni service Auth ni bucket par cette opération.
- `staging-preview` n'est pas encore qualifiée pour Auth/Storage.
- Pas de variables d'environnement Vercel configurées, ni de secrets enregistrés dans GitHub.
- Ne pas considérer les maquettes Admin/Médiathèque comme des interfaces livrées.
- La protection native de branche Neon est indisponible sur le forfait actuel ; application stricte des garde-fous manuels.
- Les autorisations de fichiers et leurs conséquences RGPD devront être qualifiées avant publication.

## Tests attendus

- [x] Neon Auth est joignable par son API de configuration sur `development`.
- [x] Le paramètre de désactivation des inscriptions publiques a été appliqué.
- [x] Les deux buckets apparaissent avec les niveaux `public_read` / `private` attendus.
- [ ] Test d'inscription publique refusée via le SDK en environnement isolé.
- [ ] Test upload/téléchargement privé avec token temporaire valide puis expiré.
- [ ] Test de refus d'accès à un média non publié.
- [ ] Vérification d'isolation entre branches.
- [ ] Contrôle des droits de suppression, crédits, conservation et purge.

**Conclusion : provisionnement préparé, implémentation applicative B02/B04 à poursuivre.**
