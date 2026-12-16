import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AccountForm, type AccountAction } from "./account-form";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const labels = {
  inscription: "Créer un compte utilisateur",
  connexion: "Connexion à mon compte",
  "mot-de-passe": "Réinitialiser mon mot de passe",
} as const satisfies Record<AccountAction, string>;

export default async function AccountActionPage({
  params,
}: {
  params: Promise<{ action: string }>;
}) {
  const { action } = await params;
  if (
    process.env.MAPIAP_USER_ACCOUNTS_ENABLED !== "true" ||
    !Object.hasOwn(labels, action)
  )
    notFound();
  const mode = action as AccountAction;

  return (
    <main className="mx-auto max-w-lg space-y-5 px-6 py-12">
      <h1 className="text-brand-navy text-2xl font-semibold">{labels[mode]}</h1>
      {mode === "inscription" && (
        <p className="text-brand-gray">
          Ce compte utilisateur ne donne pas accès à l’administration.
        </p>
      )}
      <AccountForm mode={mode} />
      <nav
        aria-label="Options de connexion"
        className="text-brand-teal-dark flex flex-wrap gap-4 text-sm underline"
      >
        {mode !== "inscription" && (
          <Link href="/compte/inscription">Créer un compte</Link>
        )}
        {mode !== "connexion" && (
          <Link href="/compte/connexion">Se connecter</Link>
        )}
        {mode !== "mot-de-passe" && (
          <Link href="/compte/mot-de-passe">Mot de passe oublié</Link>
        )}
      </nav>
    </main>
  );
}
