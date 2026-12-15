import {
  adminReturnPath,
  adminSignInPath,
} from "@/features/admin/model/return-path";

import { ContinueToAdmin } from "./continue-to-admin";

export default async function AdminAuthReturn({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    neon_auth_session_verifier?: string | string[];
    error?: string | string[];
  }>;
}) {
  const query = await searchParams;
  const next = adminReturnPath(query.next);
  if (
    query.neon_auth_session_verifier !== undefined ||
    query.error !== undefined
  ) {
    return (
      <main className="mx-auto max-w-lg space-y-4 p-8">
        <h1 className="text-xl font-semibold">
          Lien de connexion inutilisable
        </h1>
        <p>
          Demandez un nouveau lien, puis ouvrez-le dans le navigateur qui l’a
          demandé.
        </p>
        <a
          className="text-brand-teal-dark underline"
          href={adminSignInPath(next)}
        >
          Retour à la connexion
        </a>
      </main>
    );
  }

  return <ContinueToAdmin next={next} />;
}
