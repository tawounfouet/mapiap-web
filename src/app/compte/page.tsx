import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getManagedAuth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  if (process.env.MAPIAP_USER_ACCOUNTS_ENABLED !== "true") notFound();

  const session = await getManagedAuth()?.getSession();
  const user = session?.data?.user;
  if (!user?.emailVerified) redirect("/compte/connexion");

  async function signOut() {
    "use server";
    await getManagedAuth()?.signOut();
    redirect("/compte/connexion");
  }

  return (
    <main className="mx-auto max-w-lg space-y-5 px-6 py-12">
      <h1 className="text-brand-navy text-2xl font-semibold">
        Mon compte MAPIAP
      </h1>
      <p>{user.name}</p>
      <p className="text-brand-gray break-all">{user.email}</p>
      <div className="flex flex-wrap gap-4">
        <form action={signOut}>
          <button type="submit" className="text-brand-teal-dark underline">
            Se déconnecter
          </button>
        </form>
        <Link
          href="/compte/mot-de-passe"
          className="text-brand-teal-dark underline"
        >
          Réinitialiser mon mot de passe
        </Link>
      </div>
    </main>
  );
}
