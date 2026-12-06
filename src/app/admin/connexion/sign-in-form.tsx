"use client";

import { useActionState } from "react";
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

export function SignInForm() {
  const [state, action] = useActionState(signInAdmin, initialSignInState);

  return (
    <form action={action} className="mt-7 space-y-4">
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
    </form>
  );
}
