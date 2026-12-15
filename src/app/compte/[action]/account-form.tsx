"use client";

import { createAuthClient } from "@neon/auth/next";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export type AccountAction = "inscription" | "connexion" | "mot-de-passe";
const auth = createAuthClient();
const input = "border-border min-h-11 w-full rounded-md border bg-white px-3";

export function AccountForm({ mode }: { mode: AccountAction }) {
  const router = useRouter();
  const [stage, setStage] = useState<"form" | "verify" | "reset" | "done">(
    "form",
  );
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const needsPassword =
    stage === "reset" || (stage === "form" && mode !== "mot-de-passe");
  const needsCode = stage === "verify" || stage === "reset";
  const newPassword = stage === "reset" || mode === "inscription";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const address = email.trim();
    const password = String(form.get("password") ?? "");
    const otp = String(form.get("otp") ?? "").trim();

    setPending(true);
    setError("");
    setNotice("");
    try {
      if (stage === "verify") {
        const { error } = await auth.emailOtp.verifyEmail({
          email: address,
          otp,
        });
        if (error) {
          setError("Code incorrect ou expiré.");
          return;
        }
        router.replace("/compte");
      } else if (stage === "reset") {
        const { error } = await auth.emailOtp.resetPassword({
          email: address,
          otp,
          password,
        });
        if (error) {
          setError(
            "La réinitialisation a échoué. Vérifie le code et ton nouveau mot de passe.",
          );
          return;
        }
        setStage("done");
        setNotice("Mot de passe mis à jour. Tu peux te reconnecter.");
      } else if (mode === "mot-de-passe") {
        const { error } = await auth.emailOtp.requestPasswordReset({
          email: address,
        });
        if (error) {
          setError("L’envoi est momentanément indisponible.");
          return;
        }
        setStage("reset");
        setNotice(
          "Si cette adresse est associée à un compte, un code t’a été envoyé.",
        );
      } else if (mode === "inscription") {
        const { error } = await auth.signUp.email({
          email: address,
          password,
          name: String(form.get("name") ?? "").trim(),
        });
        if (error) {
          setError(
            "L’inscription a échoué. Vérifie les informations ou connecte-toi si tu as déjà un compte.",
          );
          return;
        }
        setStage("verify");
        setNotice("Saisis le code envoyé à ton adresse email.");
      } else {
        const { error } = await auth.signIn.email({ email: address, password });
        if (
          error?.code === "EMAIL_NOT_VERIFIED" ||
          error?.code === "email_not_confirmed"
        ) {
          setStage("verify");
          setNotice(
            "Saisis le code de vérification ou demande un nouvel envoi.",
          );
          return;
        }
        if (error) {
          setError("Identifiants invalides.");
          return;
        }
        router.replace("/compte");
      }
    } catch {
      setError("Le service de connexion est momentanément indisponible.");
    } finally {
      setPending(false);
    }
  }

  async function resendCode() {
    setPending(true);
    setError("");
    try {
      const { error } = await auth.emailOtp.sendVerificationOtp({
        email: email.trim(),
        type: "email-verification",
      });
      if (error) setError("Impossible de renvoyer le code pour le moment.");
      else setNotice("Un nouveau code a été demandé.");
    } catch {
      setError("Impossible de renvoyer le code pour le moment.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {stage === "form" && mode === "inscription" && (
        <label className="block space-y-1">
          <span>Nom</span>
          <input
            className={input}
            name="name"
            autoComplete="name"
            maxLength={100}
            required
          />
        </label>
      )}
      {stage !== "done" && (
        <label className="block space-y-1">
          <span>Adresse email</span>
          <input
            className={input}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            readOnly={needsCode}
            required
          />
        </label>
      )}
      {needsCode && (
        <label className="block space-y-1">
          <span>Code reçu par email</span>
          <input
            className={input}
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            required
          />
        </label>
      )}
      {needsPassword && (
        <label className="block space-y-1">
          <span>
            {stage === "reset" ? "Nouveau mot de passe" : "Mot de passe"}
          </span>
          <input
            key={stage}
            className={input}
            name="password"
            type="password"
            autoComplete={newPassword ? "new-password" : "current-password"}
            minLength={newPassword ? 12 : undefined}
            maxLength={128}
            required
          />
          {newPassword && (
            <span className="text-brand-gray block text-sm">
              12 caractères minimum.
            </span>
          )}
        </label>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm">
          {notice}
        </p>
      )}
      {stage !== "done" && (
        <button
          type="submit"
          disabled={pending}
          className="bg-brand-teal-dark min-h-11 rounded-md px-5 font-semibold text-white disabled:opacity-50"
        >
          {pending
            ? "En cours…"
            : stage === "verify"
              ? "Vérifier mon adresse"
              : stage === "reset"
                ? "Définir le nouveau mot de passe"
                : mode === "inscription"
                  ? "Créer mon compte"
                  : mode === "connexion"
                    ? "Se connecter"
                    : "Recevoir un code"}
        </button>
      )}
      {stage === "verify" && (
        <button
          type="button"
          disabled={pending}
          onClick={resendCode}
          className="text-brand-teal-dark ml-3 underline"
        >
          Renvoyer le code
        </button>
      )}
    </form>
  );
}
