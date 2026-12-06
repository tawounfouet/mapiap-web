# MAPIAP - B02 : récupération du mot de passe et vérification de l'e-mail

Date : 2026-12-06. Portée : développement et Vercel Preview uniquement.
Aucune opération sur la branche Neon `production`, aucune création de rôle administrateur.

## Constats

Le formulaire `/admin/connexion` n'exposait aucune récupération du mot de passe.
L'adresse `webmaster.mapiap@gmail.com` correspond à un compte dans Neon Auth
`development`, mais celui-ci était encore `emailVerified=false` lors du contrôle.
Le compte n'avait aucun rôle applicatif MAPIAP.

## Parcours implémentés

- `/admin/mot-de-passe-oublie` : envoyer un OTP via
  `POST /email-otp/request-password-reset` du fournisseur Neon Auth avec un corps `{ email }`.
- `/admin/reinitialiser-mot-de-passe` : envoyer le code OTP et un nouveau
  mot de passe via `auth.emailOtp.resetPassword`.
- `/admin/verifier-email` : envoyer puis vérifier un OTP d'e-mail via
  `auth.emailOtp.sendVerificationOtp` et `auth.emailOtp.verifyEmail`.
- `/admin/connexion` : navigation vers les pages de récupération et de vérification.

Neon Auth crée et limite les OTP. Le code et le mot de passe ne figurent pas
dans l'URL et ne sont pas journalisés par MAPIAP. Le formulaire exige au moins
12 caractères pour le mot de passe.
Une demande de code retourne le même message que l'adresse existe ou non.
Les inscriptions publiques restent désactivées.

## Contrôles de recette à effectuer

1. Vérifier la disponibilité des trois routes publiques sous `/admin`.
2. Demander un code depuis la Preview réellement reliée à Neon `development`.
3. Confirmer la livraison du message sur Gmail (ou les courriers indésirables).
4. Changer le mot de passe sans transmettre le code ni le mot de passe.
5. Vérifier séparément l'e-mail et observer `emailVerified=true` dans Neon.
6. Tester la connexion réelle et le refus d'accès avant le bootstrap RBAC.
7. Autoriser le compte via `B02_FIRST_ADMIN_RUNBOOK.md` et consigner
   la décision d'attribution du rôle `admin`.

## Préconditions d'environnement

La Preview doit contenir `NEON_AUTH_BASE_URL` vers la branche Neon Auth
`development` et `NEON_AUTH_COOKIE_SECRET` (32 caractères minimum,
secret serveur). Ne pas installer ces secrets dans Git ou la production.
Si la Preview est protégée par Vercel Authentication, il faut autoriser
explicitement le testeur avant la recette; Neon Auth ne contourne pas cette protection.

## Vérification SDK

Endpoints documentés pour `@neon/auth` :
https://neon.com/docs/auth/guides/plugins/email-otp

Les appels réels restent à valider avec le SDK installé `@neon/auth@0.8.2`
et la branche de développement; un succès de compilation ne prouve
pas la délivrabilité d'un OTP.

## Réserves

La réinitialisation de mot de passe et la vérification d'adresse
n'accordent aucun privilège applicatif. Aucune clôture B02
ni mise en production avant recette par le titulaire.
