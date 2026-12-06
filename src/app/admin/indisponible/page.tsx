import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Service d'administration indisponible",
  robots: { index: false, follow: false },
};

export default function AdminUnavailablePage() {
  return (
    <main className="bg-surface-muted flex min-h-screen items-center justify-center px-5">
      <section
        className="border-border w-full max-w-lg rounded-xl border bg-white p-8"
        role="alert"
      >
        <h1 className="text-brand-navy text-2xl font-semibold">
          Administration momentanément indisponible
        </h1>
        <p className="text-brand-gray mt-4 leading-7">
          La vérification des accès ne peut pas aboutir. Aucun contenu privé
          n&apos;est accessible pour le moment.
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
