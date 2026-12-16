import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SignInForm } from "@/app/admin/connexion/sign-in-form";
import { adminReturnPath } from "@/features/admin/model/return-path";

export const metadata: Metadata = {
  title: "Connexion à l'administration",
  robots: { index: false, follow: false },
};

export default async function AdminSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const next = adminReturnPath((await searchParams).next);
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
        <SignInForm
          next={next}
          magicLinkEnabled={
            process.env.MAPIAP_ADMIN_MAGIC_LINK_ENABLED === "true"
          }
        />
        {process.env.MAPIAP_USER_ACCOUNTS_ENABLED === "true" && (
          <Link
            className="text-brand-teal-dark mt-4 inline-block text-sm underline"
            href="/compte/mot-de-passe"
          >
            Mot de passe oublié ou à définir
          </Link>
        )}
        <p className="text-brand-gray mt-6 text-xs">
          Aucun compte ne peut être créé librement depuis cette page.
        </p>
      </section>
    </main>
  );
}
