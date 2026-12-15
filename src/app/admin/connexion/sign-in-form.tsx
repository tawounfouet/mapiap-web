"use client";

import { useActionState, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { signInAdmin } from "@/features/admin/server/actions";
import type { SignInState } from "@/features/admin/model/sign-in-state";

const initialSignInState: SignInState = { error: null };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      className="bg-brand-teal hover:bg-brand-teal-dark mt-5 min-h-11 w-full rounded-md px-5 font-semibold text-white transition-colors disabled:opacity-50"
      disabled={pending}
      type="submit"
    >
      {pending ? "Connexion..." : "Se connecter"}
    </button>
  );
}

export function SignInForm({
  next,
  magicLinkEnabled,
}: {
  next: string;
  magicLinkEnabled: boolean;
}) {
  const [state, action] = useActionState(signInAdmin, initialSignInState);
  const emailInput = useRef<HTMLInputElement>(null);
  const [linkRequest, setLinkRequest] = useState<
    "idle" | "pending" | "sent" | "error"
  >("idle");

  async function requestLink() {
    const email = emailInput.current;
    if (!email?.reportValidity()) return;

    setLinkRequest("pending");
    const callback = new URL("/admin/retour", window.location.origin);
    callback.searchParams.set("next", next);

    try {
      const response = await fetch("/api/auth/sign-in/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.value.trim(),
          callbackURL: callback.href,
        }),
      });
      setLinkRequest(
        response.status === 429 || response.status >= 500 ? "error" : "sent",
      );
    } catch {
      setLinkRequest("error");
    }
  }

  return (
    <form action={action} className="mt-7 space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label
          className="text-brand-navy mb-2 block text-sm font-semibold"
          htmlFor="admin-email"
        >
          Adresse email professionnelle
        </label>
        <input
          autoComplete="username"
          className="border-border focus:border-brand-teal min-h-11 w-full rounded-md border bg-white px-4 outline-offset-2"
          id="admin-email"
          name="email"
          ref={emailInput}
          required
          type="email"
        />
      </div>
      <div>
        <label
          className="text-brand-navy mb-2 block text-sm font-semibold"
          htmlFor="admin-password"
        >
          Mot de passe
        </label>
        <input
          autoComplete="current-password"
          className="border-border focus:border-brand-teal min-h-11 w-full rounded-md border bg-white px-4 outline-offset-2"
          id="admin-password"
          name="password"
          required
          type="password"
        />
      </div>
      {state.error && (
        <p
          aria-live="polite"
          className="text-sm font-medium text-red-700"
          role="alert"
        >
          {state.error}
        </p>
      )}
      <SubmitButton />
      {magicLinkEnabled && (
        <>
          <button
            className="border-brand-teal-dark text-brand-teal-dark hover:bg-surface-muted min-h-11 w-full rounded-md border px-5 font-semibold disabled:opacity-50"
            disabled={linkRequest === "pending"}
            onClick={requestLink}
            type="button"
          >
            {linkRequest === "pending"
              ? "Envoi en cours..."
              : "Recevoir un lien de connexion"}
          </button>
          {linkRequest === "sent" && (
            <p className="text-brand-gray text-sm" role="status">
              Si ton compte est habilité, tu recevras un lien de connexion.
              Ouvre-le dans ce même navigateur.
            </p>
          )}
          {linkRequest === "error" && (
            <p className="text-sm font-medium text-red-700" role="alert">
              Impossible d’envoyer le lien pour le moment. Réessaie dans
              quelques instants.
            </p>
          )}
        </>
      )}
    </form>
  );
}
