# B02 - Procédure contrôlée pour le premier administrateur MAPIAP

Date : 2026-12-06. Cette procédure ne valide **aucun titulaire par défaut**.

## Conditions préalables bloquantes

1. Obtenir la validation explicite du cabinet sur **l'adresse email du titulaire** et le rôle `admin`. L'identité de Yves TCHAMO ou de toute autre personne n'est pas déduite d'un CV, d'une boîte technique ou d'un nom.
2. Vérifier que le compte existe dans **Neon Auth, branche development** et que le titulaire peut réellement se connecter, avec email vérifié. Un compte créé avec l'API d'administration Neon sans mot de passe n'est pas, à lui seul, un parcours de connexion testé.
3. Noter le vrai `user.id` fourni par Neon Auth, sans prendre l'email pour identifiant et sans écrire dans `neon_auth`.
4. Consigner une preuve de décision approuvée, distincte du dossier public GitHub. Vérifier les droits de l'opérateur sur `mapiap` en environnement de développement.
5. Conserver `production` hors de toute opération B02 de bootstrap. Aucun secret ni mot de passe ne doit être committé.

## Commandes locales, sans exposition de secrets

```bash
node scripts/b02-bootstrap-first-admin.mjs --dry-run

# Fournir toutes ces valeurs depuis un gestionnaire de secrets :
# DATABASE_URL (rôle habilité aux tables app_users / app_user_roles)
# MAPIAP_NEON_BRANCH_ID=br-tiny-lab-bgnhrra9
# MAPIAP_ADMIN_AUTH_SUBJECT (Neon Auth user.id vérifié)
# MAPIAP_ADMIN_DISPLAY_NAME (nom approuvé)
# MAPIAP_ADMIN_APPROVAL_REF (référence de décision approuvée)

node scripts/b02-bootstrap-first-admin.mjs --apply
```

Le script refuse l'exécution depuis CI/Vercel, refuse toute branche différente de `development`, vérifie l'identifiant **réel** de la branche PostgreSQL, bloque si un administrateur existe déjà, et applique les écritures dans une transaction atomique. Il n'envoie aucun email et ne crée aucun compte Neon Auth.

## Scénarios de recette après invitation contrôlée

| Cas                                  | Résultat requis                                                     |
| ------------------------------------ | ------------------------------------------------------------------- |
| Visiteur anonyme sur `/admin`        | Redirection `/admin/connexion`, aucun contenu privé                 |
| Compte Neon Auth non habilité        | `403` sur `/api/admin/me`                                           |
| Compte `active` avec rôle `admin`    | `200` sur `/api/admin/me`, accès `/admin`                           |
| Compte avec email non vérifié        | Accès refusé                                                        |
| Compte `suspended` ou rôle révoqué   | Refus au prochain contrôle métier                                   |
| Connexion à une autre branche        | `503`, aucune donnée privée                                         |
| Neon Auth ou PostgreSQL indisponible | `503` ou page d'indisponibilité, pas de dégradation en accès public |
| Déconnexion confirmée                | Session invalidée, réaccès refusé                                   |
| Échec de déconnexion                 | Ne pas afficher un succès trompeur                                  |
| Pages publiques existantes           | Aucune régression                                                   |

## Preuves à annexer pour clôturer le parcours réel

- Adresse confirmée et titulaire, sous contrôle du cabinet, dans un registre privé.
- Preuve de connexion avec email vérifié, sans publier cookies, tokens ou mots de passe.
- Capture des statuts 401, 403, 200 et 503, sans données personnelles.
- Vérification de suspension/révocation avec restauration contrôlée du compte de recette.
- Validation formelle de la matrice RBAC par Yves, GO/NO-GO de publication séparé.

Ne pas prétendre avoir testé le parcours réel tant que le compte validé et sa session ne sont pas disponibles. **CI verte + Preview READY ne suffisent pas à une clôture métier.**
