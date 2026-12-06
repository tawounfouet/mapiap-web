"use client";

import { useActionState } from "react";
import Link from "next/link";

import { AuthCard } from "@/app/admin/_components/auth-card";
import {
  sendEmailVerificationCode,
  verifyAdminEmail,
} from "@/features/admin/server/recovery-actions";

export default function VerifyEmailPage() {
  const [requestState, sendAction, requesting] = useActionState(
    sendEmailVerificationCode,
    { error: null, success: false },
  );
  const [verifyState, verifyAction, verifying] = useActionState(
    verifyAdminEmail,
    { error: null, success: false },
  );

  return (
    <AuthCard
      title="Vérifier mon adresse e-mail"
      description="Validez l'adresse du compte MAPIAP avec le code envoyé par Neon Auth."
    >
      <div className="mt-7 space-y-6">
        <form action={sendAction} className="space-y-3">
          <label
            className="text-brand-navy block text-sm font-semibold"
            htmlFor="verify-send-email"
          >
            Adresse e-mail
          </label>
          <input
            autoComplete="email"
            className="border-border min-h-11 w-full rounded-md border px-4"
            id="verify-send-email"
            name="email"
            required
            type="email"
          />
          {requestState.success && (
            <p className="text-brand-navy text-sm" role="status">
              Si cette adresse est reconnue, un code de vérification a été
              demandé.
            </p>
          )}
          {requestState.error && (
            <p className="text-sm text-red-700" role="alert">
              {requestState.error}
            </p>
          )}
          <button
            className="bg-brand-teal min-h-11 w-full rounded-md px-5 font-semibold text-white disabled:opacity-50"
            disabled={requesting}
            type="submit"
          >
            {requesting ? "Envoi..." : "Envoyer un code de vérification"}
          </button>
        </form>
        <div className="border-border border-t pt-6">
          {verifyState.success ? (
            <p className="text-brand-navy text-sm" role="status">
              Adresse vérifiée.{" "}
              <Link
                className="text-brand-teal-dark font-semibold underline"
                href="/admin/connexion"
              >
                Se connecter
              </Link>
            </p>
          ) : (
            <form action={verifyAction} className="space-y-3">
              <label
                className="text-brand-navy block text-sm font-semibold"
                htmlFor="verify-confirm-email"
              >
                Adresse e-mail
              </label>
              <input
                autoComplete="email"
                className="border-border min-h-11 w-full rounded-md border px-4"
                id="verify-confirm-email"
                name="email"
                required
                type="email"
              />
              <label
                className="text-brand-navy block text-sm font-semibold"
                htmlFor="verify-confirm-code"
              >
                Code reçu
              </label>
              <input
                autoComplete="one-time-code"
                className="border-border min-h-11 w-full rounded-md border px-4"
                id="verify-confirm-code"
                inputMode="numeric"
                name="otp"
                pattern="[0-9]{6,8}"
                required
              />
              {verifyState.error && (
                <p className="text-sm text-red-700" role="alert">
                  {verifyState.error}
                </p>
              )}
              <button
                className="bg-brand-teal min-h-11 w-full rounded-md px-5 font-semibold text-white disabled:opacity-50"
                disabled={verifying}
                type="submit"
              >
                {verifying ? "Vérification..." : "Valider mon e-mail"}
              </button>
            </form>
          )}
        </div>
      </div>
    </AuthCard>
  );
}
