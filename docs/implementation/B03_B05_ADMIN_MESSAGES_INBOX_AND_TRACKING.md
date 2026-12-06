# MAPIAP - Administration des messages et suivi des demandes

Date : 6 décembre 2026  
Branche : `feat/mapiap-admin-messages-inbox`  
Base : `feat/mapiap-b05-neon-editorial-integration`  
Statut : **développement / recette non-production**, aucun GO public ni aucune fusion `main`.

## 1. Intention

Les demandes générées par le formulaire de contact MAPIAP doivent pouvoir être
consultées, recherchées et traitées dans la même administration que les actualités,
avec leur propre modèle métier. Ce ne sont **pas** des e-mails synchronisés depuis
IONOS : seuls les messages entrés dans `contact_requests` sont concernés.

Un e-mail de notification reçu par IONOS et un message entrant suivi en base sont
deux objets distincts ; leurs statuts ne doivent jamais être confondus.

## 2. Interfaces

| Route                        | Fonction                                                             | Autorisation                 |
| ---------------------------- | -------------------------------------------------------------------- | ---------------------------- |
| `/admin`                     | Accès aux rubriques Actualités, Messages et Médias                   | `dashboard.read`             |
| `/admin/messages`            | Liste exhaustive par pagination de 25, recherche, statut et priorité | `contacts.read`              |
| `/admin/messages/[id]`       | Contact complet, réponse via logiciel mail, suivi, événements        | `contacts.read`              |
| Action serveur de traitement | Changement de statut, priorité, note interne                         | `contacts.manage` + rôle SQL |

La liste inclut les demandes archivées et exclut celles supprimées logiquement
(`deleted_at IS NOT NULL`). Aucun plafond de 50 messages ; la navigation utilise
25 lignes par page. Les statistiques sont calculées sur toutes les demandes non
supprimées de la branche courante.

### Champs affichés

- Identifiant, nom, adresse e-mail, organisation, téléphone, message.
- Date de réception, date de mise à jour, résolution et archivage.
- Statut de traitement : `new`, `to_review`, `in_progress`,
  `resolved`, `archived`.
- Priorité : `low`, `normal`, `high`.
- État technique de notification issu de `email_outbox` : indépendant du statut
  de traitement.
- Journal des changements : ancien/nouveau statut et priorité, note interne,
  collaborateur, date.

Le bouton « Répondre par e-mail » ouvre le client de messagerie par défaut
(`mailto:`). **Il n'envoie pas de réponse depuis MAPIAP et ne journalise pas
un e-mail sortant**. Cette fonctionnalité nécessiterait un lot distinct.

## 3. Machine à états

| Statut actuel | Transitions autorisées                 |
| ------------- | -------------------------------------- |
| `new`         | `to_review`, `in_progress`, `archived` |
| `to_review`   | `in_progress`, `archived`              |
| `in_progress` | `to_review`, `resolved`, `archived`    |
| `resolved`    | `in_progress`, `archived`              |
| `archived`    | Aucune : lecture seule                 |

Le statut peut rester identique pour une modification de priorité ou l'ajout
d'une note. Les transitions prennent en compte le statut et la priorité
attendus afin d'éviter l'écrasement silencieux de changements concurrents.

## 4. Données et audit

Migration additive `db/migrations/0010_contact_tracking_history.sql` :

- Nouvelle table `contact_request_events` avec FK vers `contact_requests`.
- Fonction transactionnelle `mapiap_manage_contact`, `SECURITY DEFINER`,
  révocation explicite du droit d'exécution public.
- Verrouillage `FOR UPDATE`, vérification du statut et de la priorité
  attendus avant mutation.
- Vérification d'un utilisateur `active` possédant le rôle `admin`.
- Archivage terminal, notes internes plafonnées, pas de suppression physique.
- Historique créé dans la même transaction que la mise à jour de la demande.
- Nom de l'acteur enregistré dans l'événement, sans octroyer au rôle de lecture
  des permissions nouvelles sur `app_users`.

### Rôles SQL

- Rôle déjà existant `mapiap_messages_read_dev` : lecture des messages,
  notifications et nouveaux événements, sans autorisation d'écriture.
- Nouveau `mapiap_messages_manage_dev` : **uniquement EXECUTE** sur
  `mapiap_manage_contact`. Il reste `NOLOGIN` jusqu'au provisioning de
  credentials dédiés.
- Staging : équivalents suffixés `_preview` à provisionner sur la branche
  Neon adéquate.
- Aucun recours au rôle propriétaire dans le code applicatif.

Scripts de permissions :

- `db/permissions/B05_MESSAGES_MANAGE_DEVELOPMENT.sql`.
- `db/permissions/B05_MESSAGES_MANAGE_PREVIEW.sql`.

La route de gestion refuse les requêtes si le rôle SQL, la branche Auth,
la branche de lecture et la branche de gestion ne concordent pas.

## 5. Variables de configuration

```dotenv
# Existent déjà dans le socle B02/B03, sur une même branche Neon :
MAPIAP_AUTHZ_NEON_BRANCH_ID=
MAPIAP_MESSAGES_DATABASE_URL=
MAPIAP_MESSAGES_NEON_BRANCH_ID=

# Nouvelles variables serveur, pour un rôle SQL de gestion distinct :
MAPIAP_MESSAGES_MANAGE_DATABASE_URL=
MAPIAP_MESSAGES_MANAGE_NEON_BRANCH_ID=
```

Le rôle de gestion reste inutilisable tant que des credentials SQL
séparés, limités et vérifiés n'ont pas été provisionnés. Dans ce cas, la
consultation reste disponible et les contrôles d'édition sont masqués.

## 6. Recette de validation

| ID     | Cas à vérifier                                              | Attendu                                                  |
| ------ | ----------------------------------------------------------- | -------------------------------------------------------- |
| MSG-01 | Visiteur anonyme sur `/admin/messages`                      | Redirection vers connexion                               |
| MSG-02 | Compte sans `contacts.read`                                 | Refus                                                    |
| MSG-03 | Compte autorisé, 0 demande                                  | État vide explicite                                      |
| MSG-04 | Plus de 50 demandes fictives autorisées                     | Toutes accessibles par pagination                        |
| MSG-05 | Recherche et filtres combinés                               | Résultats corrects, sans fuite inter-branche             |
| MSG-06 | Une fiche                                                   | Contenu complet, statut et priorité exacts               |
| MSG-07 | Compte lecteur                                              | Aucune action de mise à jour                             |
| MSG-08 | Admin actif                                                 | Transition `new -> to_review -> in_progress -> resolved` |
| MSG-09 | Changement de priorité et note                              | Historique transactionnel                                |
| MSG-10 | Rejeu concurrent avec anciens statuts                       | Refus du conflit                                         |
| MSG-11 | Archived                                                    | Lecture seule                                            |
| MSG-12 | Faux rôle ou mauvaise branche SQL                           | Refus et aucune mise à jour                              |
| MSG-13 | Événement Resend délivré                                    | Notification distincte du suivi métier                   |
| MSG-14 | Tentative de lecture d'une demande `deleted_at IS NOT NULL` | Non exposée                                              |

**Aucun test connecté avec un administrateur réel ne doit être considéré réussi
sans session validée et preuve de résultat SQL.**

## 7. Périmètre hors lot

- Synchronisation de l'intégralité des messages de la boîte IONOS.
- Envoi des réponses depuis l'administration et suivi automatique des réponses.
- Affectation à plusieurs collaborateurs, notifications de rappel, SLA, exports.
- Suppression ou purge RGPD sans décision documentaire et autorisation métier.

## 8. Dépendances

La preuve récente Resend -> webhook -> Neon est validée sur deux événements
synthétiques, mais ne couvre pas l'enregistrement du formulaire Contact + Outbox
ni la réception dans IONOS d'une demande réelle. Ne pas clôturer B03 sur la seule
base de ces événements.

Neon Auth `webmaster.mapiap@gmail.com` a été créé sans rôle administrateur.
Le premier bootstrap B02, la vérification d'e-mail et la connexion réelle
sont des prérequis à la recette de mise à jour des messages.

**Décision : GO poursuite développement UI/BDD sur branche dédiée ;
NO-GO déploiement production et NO-GO clôture B02/B03/B05.**

## 9. Mise à jour opérationnelle - Neon Development

Le 6 décembre 2026, la migration additive `0010` et le script de permissions
Development ont été appliqués transactionnellement sur la branche Neon
`br-tiny-lab-bgnhrra9` du projet `mapiap-backend`.

Vérifications directes PostgreSQL :

- `contact_request_events` existe et le registre contient `0010`.
- `mapiap_messages_read_dev` peut consulter `contact_requests` et
  `contact_request_events`, sans droit de modification ni exécution du workflow.
- `mapiap_messages_manage_dev` possède seulement `EXECUTE` sur
  `mapiap_manage_contact`, aucun droit direct SELECT/UPDATE sur les messages,
  et reste **NOLOGIN**.
- Inventaire de recette : **0 message Contact, 0 événement de suivi**.
- Aucune migration sur `staging-preview` ou Production.

La mutation en ligne reste délibérément indisponible jusqu'à création des
credentials limités, configuration serveur sur la branche de Preview et
recette d'un compte administrateur réellement authentifié.
