"use client";

import { useActionState } from "react";
import Link from "next/link";

import { AuthCard } from "@/app/admin/_components/auth-card";
import { sendPasswordResetCode } from "@/features/admin/server/recovery-actions";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState(sendPasswordResetCode, {
    error: null,
    success: false,
  });

  return (
    <AuthCard
      title="Mot de passe oublié"
      description="Recevez un code temporaire à l'adresse e-mail de votre compte MAPIAP."
    >
      {state.success ? (
        <div aria-live="polite" className="mt-7 space-y-4" role="status">
          <p className="text-brand-navy text-sm leading-6">
            Si cette adresse est reconnue, un code a été demandé. Consultez
            votre boîte de réception et vos courriers indésirables.
          </p>
          <Link
            className="bg-brand-teal flex min-h-11 items-center justify-center rounded-md px-5 font-semibold text-white"
            href="/admin/reinitialiser-mot-de-passe"
          >
            Saisir le code
          </Link>
        </div>
      ) : (
        <form action={action} className="mt-7 space-y-4">
          <label
            className="text-brand-navy block text-sm font-semibold"
            htmlFor="forgot-email"
          >
            Adresse e-mail
          </label>
          <input
            autoComplete="email"
            className="border-border min-h-11 w-full rounded-md border px-4"
            id="forgot-email"
            name="email"
            required
            type="email"
          />
          {state.error && (
            <p className="text-sm text-red-700" role="alert">
              {state.error}
            </p>
          )}
          <button
            className="bg-brand-teal hover:bg-brand-teal-dark min-h-11 w-full rounded-md px-5 font-semibold text-white disabled:opacity-50"
            disabled={pending}
            type="submit"
          >
            {pending ? "Envoi..." : "Envoyer un code"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
