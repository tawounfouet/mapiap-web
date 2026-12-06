import type { Metadata } from "next";
import Link from "next/link";

import { AdminActivationForm } from "@/app/admin/activation/activation-form";

export const metadata: Metadata = {
  title: "Activation du compte - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default function AdminActivationPage() {
  return (
    <main className="bg-surface-muted flex min-h-screen items-center justify-center px-5 py-12">
      <section className="border-border w-full max-w-lg rounded-xl border bg-white p-8">
        <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
          MAPIAP - Accès privé
        </p>
        <h1 className="text-brand-navy mt-3 text-3xl font-semibold">
          Activer votre connexion
        </h1>
        <p className="text-brand-gray mt-4 text-sm leading-7">
          Saisissez l&apos;adresse autorisée par le cabinet. Si votre compte
          existe, vous recevrez un lien de connexion à usage temporaire par
          e-mail. L&apos;inscription libre est désactivée et aucune permission
          administrative n&apos;est attribuée par cette opération.
        </p>
        <AdminActivationForm />
        <p className="text-brand-gray mt-5 text-xs">
          Ne transmettez jamais votre lien de connexion à une autre personne.
        </p>
        <Link
          className="text-brand-teal-dark mt-5 inline-block text-sm underline"
          href="/admin/connexion"
        >
          Retour à la connexion
        </Link>
      </section>
    </main>
  );
}
