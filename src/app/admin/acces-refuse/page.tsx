import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Accès non autorisé",
  robots: { index: false, follow: false },
};

export default function AdminForbiddenPage() {
  return (
    <main className="bg-surface-muted flex min-h-screen items-center justify-center px-5">
      <section className="border-border w-full max-w-lg rounded-xl border bg-white p-8">
        <h1 className="text-brand-navy text-2xl font-semibold">
          Accès non autorisé
        </h1>
        <p className="text-brand-gray mt-4 leading-7">
          Votre compte est connecté, mais aucun droit MAPIAP suffisant ne lui a
          été attribué. Contactez un administrateur habilité.
        </p>
        <Link
          className="text-brand-teal-dark mt-6 inline-block underline"
          href="/"
        >
          Retour au site public
        </Link>
      </section>
    </main>
  );
}
