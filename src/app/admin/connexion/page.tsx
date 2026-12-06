import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SignInForm } from "@/app/admin/connexion/sign-in-form";

export const metadata: Metadata = {
  title: "Connexion à l'administration",
  robots: { index: false, follow: false },
};

export default function AdminSignInPage() {
  return (
    <main className="bg-surface-muted flex min-h-screen items-center justify-center px-5 py-12">
      <section
        aria-labelledby="admin-sign-in-title"
        className="border-border w-full max-w-md rounded-xl border bg-white p-8 shadow-sm"
      >
        <Link aria-label="Retour au site public MAPIAP" href="/">
          <Image
            alt="MAPIAP Audit & Conseils"
            height={70}
            src="/brand/mapiap-horizontal-dark.svg"
            width={210}
          />
        </Link>
        <p className="text-brand-teal-dark mt-8 text-xs font-bold tracking-widest uppercase">
          Espace réservé
        </p>
        <h1
          className="text-brand-navy mt-3 text-3xl font-semibold"
          id="admin-sign-in-title"
        >
          Administration MAPIAP
        </h1>
        <p className="text-brand-gray mt-2 text-sm leading-6">
          Accès réservé aux collaborateurs habilités. La connexion seule ne
          donne pas de droits de publication.
        </p>
        <SignInForm />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            className="text-brand-teal-dark font-medium underline underline-offset-4"
            href="/admin/mot-de-passe-oublie"
          >
            Mot de passe oublié ?
          </Link>
          <Link
            className="text-brand-teal-dark font-medium underline underline-offset-4"
            href="/admin/verifier-email"
          >
            Vérifier mon e-mail
          </Link>
        </div>
        <p className="text-brand-gray mt-6 text-xs">
          Aucun compte ne peut être créé librement depuis cette page.
        </p>
      </section>
    </main>
  );
}
