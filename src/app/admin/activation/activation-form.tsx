"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  requestAdminActivationLink,
  type ActivationState,
} from "@/features/admin/server/activation-actions";

const initial: ActivationState = { status: "idle", message: "" };

function SubmitActivation() {
  const { pending } = useFormStatus();
  return (
    <button
      className="bg-brand-navy min-h-11 w-full rounded-md px-4 font-semibold text-white disabled:opacity-50"
      disabled={pending}
      type="submit"
    >
      {pending ? "Envoi en cours..." : "Recevoir un lien de connexion"}
    </button>
  );
}

export function AdminActivationForm() {
  const [state, action] = useActionState(requestAdminActivationLink, initial);

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label
          className="text-brand-navy mb-2 block text-sm font-semibold"
          htmlFor="activation-email"
        >
          Adresse e-mail autorisée
        </label>
        <input
          autoComplete="email"
          className="border-border focus:border-brand-teal min-h-11 w-full rounded-md border bg-white px-4 outline-offset-2"
          id="activation-email"
          name="email"
          required
          type="email"
        />
      </div>
      <SubmitActivation />
      {state.status !== "idle" && (
        <p
          aria-live="polite"
          className={
            state.status === "sent"
              ? "text-brand-teal-dark text-sm"
              : "text-sm text-red-700"
          }
          role="status"
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
