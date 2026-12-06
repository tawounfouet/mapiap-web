import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="bg-surface-muted flex min-h-screen items-center justify-center px-5 py-12">
      <section className="border-border w-full max-w-md rounded-xl border bg-white p-8 shadow-sm">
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
        <h1 className="text-brand-navy mt-3 text-2xl font-semibold">{title}</h1>
        <p className="text-brand-gray mt-2 text-sm leading-6">{description}</p>
        {children}
        <Link
          className="text-brand-teal-dark mt-6 inline-block text-sm font-medium underline underline-offset-4"
          href="/admin/connexion"
        >
          Retour à la connexion
        </Link>
      </section>
    </main>
  );
}
