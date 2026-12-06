"use client";

import { useActionState } from "react";
import Link from "next/link";

import { AuthCard } from "@/app/admin/_components/auth-card";
import { resetAdminPassword } from "@/features/admin/server/recovery-actions";

export default function ResetPasswordPage() {
  const [state, action, pending] = useActionState(resetAdminPassword, {
    error: null,
    success: false,
  });

  return (
    <AuthCard
      title="Définir un nouveau mot de passe"
      description="Renseignez le code reçu par e-mail et choisissez un mot de passe unique."
    >
      {state.success ? (
        <div aria-live="polite" className="mt-7 space-y-4" role="status">
          <p className="text-brand-navy text-sm leading-6">
            Mot de passe modifié. Si votre e-mail n&apos;est pas encore vérifié,
            validez-le avant votre première connexion.
          </p>
          <Link
            className="text-brand-teal-dark block text-sm font-semibold underline"
            href="/admin/verifier-email"
          >
            Vérifier mon adresse e-mail
          </Link>
          <Link
            className="bg-brand-teal flex min-h-11 items-center justify-center rounded-md px-5 font-semibold text-white"
            href="/admin/connexion"
          >
            Se connecter
          </Link>
        </div>
      ) : (
        <form action={action} className="mt-7 space-y-4">
          <div>
            <label
              className="text-brand-navy mb-2 block text-sm font-semibold"
              htmlFor="reset-email"
            >
              Adresse e-mail
            </label>
            <input
              autoComplete="email"
              className="border-border min-h-11 w-full rounded-md border px-4"
              id="reset-email"
              name="email"
              required
              type="email"
            />
          </div>
          <div>
            <label
              className="text-brand-navy mb-2 block text-sm font-semibold"
              htmlFor="reset-code"
            >
              Code reçu
            </label>
            <input
              autoComplete="one-time-code"
              className="border-border min-h-11 w-full rounded-md border px-4"
              id="reset-code"
              inputMode="numeric"
              name="otp"
              pattern="[0-9]{6,8}"
              required
            />
          </div>
          <div>
            <label
              className="text-brand-navy mb-2 block text-sm font-semibold"
              htmlFor="reset-password"
            >
              Nouveau mot de passe (12 caractères minimum)
            </label>
            <input
              autoComplete="new-password"
              className="border-border min-h-11 w-full rounded-md border px-4"
              id="reset-password"
              minLength={12}
              name="password"
              required
              type="password"
            />
          </div>
          <div>
            <label
              className="text-brand-navy mb-2 block text-sm font-semibold"
              htmlFor="reset-confirm"
            >
              Confirmer le mot de passe
            </label>
            <input
              autoComplete="new-password"
              className="border-border min-h-11 w-full rounded-md border px-4"
              id="reset-confirm"
              minLength={12}
              name="confirm"
              required
              type="password"
            />
          </div>
          {state.error && (
            <p className="text-sm text-red-700" role="alert">
              {state.error}
            </p>
          )}
          <button
            className="bg-brand-teal min-h-11 w-full rounded-md px-5 font-semibold text-white disabled:opacity-50"
            disabled={pending}
            type="submit"
          >
            {pending ? "Vérification..." : "Réinitialiser mon mot de passe"}
          </button>
          <Link
            className="text-brand-teal-dark block text-sm underline"
            href="/admin/mot-de-passe-oublie"
          >
            Demander un nouveau code
          </Link>
        </form>
      )}
    </AuthCard>
  );
}
