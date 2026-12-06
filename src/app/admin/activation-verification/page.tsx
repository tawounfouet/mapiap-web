import type { Metadata } from "next";
import Link from "next/link";

import { getManagedAuth } from "@/lib/auth/server";

export const metadata: Metadata = {
  title: "Vérification de la connexion - MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminActivationVerification() {
  const auth = getManagedAuth();
  let authenticated = false;
  let verified = false;

  if (auth) {
    try {
      const result = await auth.getSession();
      authenticated = !!result.data?.user?.id;
      verified = authenticated && result.data?.user?.emailVerified === true;
    } catch {
      // Fail closed on session or provider errors.
    }
  }

  return (
    <main className="bg-surface-muted flex min-h-screen items-center justify-center px-5 py-12">
      <section className="border-border w-full max-w-lg rounded-xl border bg-white p-8">
        <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
          MAPIAP - Activation
        </p>
        <h1 className="text-brand-navy mt-3 text-2xl font-semibold">
          {verified ? "Identité vérifiée" : "Vérification nécessaire"}
        </h1>
        <p className="text-brand-gray mt-4 text-sm leading-7">
          {verified
            ? "Votre session est authentifiée et votre adresse e-mail est vérifiée. Le cabinet doit encore valider les habilitations applicatives avant tout accès au back-office."
            : authenticated
              ? "Une session a été ouverte, mais la vérification de l'adresse n'est pas encore confirmée. L'accès administrateur reste fermé."
              : "Aucune session vérifiée n'a été détectée. Demandez un nouveau lien de connexion puis ouvrez-le depuis votre boîte e-mail."}
        </p>
        {verified ? (
          <Link
            className="text-brand-teal-dark mt-6 inline-block text-sm font-semibold underline"
            href="/admin"
          >
            Vérifier mon accès au back-office
          </Link>
        ) : (
          <Link
            className="text-brand-teal-dark mt-6 inline-block text-sm font-semibold underline"
            href="/admin/activation"
          >
            Demander un lien de connexion
          </Link>
        )}
      </section>
    </main>
  );
}
