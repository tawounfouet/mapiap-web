"use client";

import { useState, type FormEvent } from "react";
import { createAuthClient } from "@neon/auth/next";

const authClient = createAuthClient();

type ActivationResult = {
  status: "idle" | "sent" | "unavailable";
  message: string;
};

const SUCCESS_MESSAGE =
  "Si cette adresse possède un compte préautorisé, un lien de connexion temporaire vient de lui être envoyé.";

export function AdminActivationForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<ActivationResult>({
    status: "idle",
    message: "",
  });
  const [pending, setPending] = useState(false);

  async function submitActivation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const candidate = email.trim().toLowerCase();
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate) ||
      candidate.length > 254
    ) {
      setState({
        status: "unavailable",
        message: "Vérifiez votre adresse e-mail.",
      });
      return;
    }
    setPending(true);
    try {
      const { error } = await authClient.signIn.magicLink({
        email: candidate,
        callbackURL: "/admin/activation-verification",
      });
      setState(
        error
          ? {
              status: "unavailable",
              message:
                "Le service de connexion est momentanément indisponible.",
            }
          : { status: "sent", message: SUCCESS_MESSAGE },
      );
    } catch {
      setState({
        status: "unavailable",
        message: "Le service de connexion est momentanément indisponible.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="mt-6 space-y-4" onSubmit={submitActivation}>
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
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </div>
      <button
        className="bg-brand-navy min-h-11 w-full rounded-md px-4 font-semibold text-white disabled:opacity-50"
        disabled={pending}
        type="submit"
      >
        {pending ? "Envoi en cours..." : "Recevoir un lien de connexion"}
      </button>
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
