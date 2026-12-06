import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getAdminAccess } from "@/lib/auth/authorization";
import { hasAdminPermission } from "@/lib/auth/permissions";
import { listEditorialArticles } from "@/features/editorial/server/editorial-service";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Actualités - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function EditorialArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ erreur?: string }>;
}) {
  const access = await getAdminAccess("articles.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const result = await listEditorialArticles();
  if (!result.ok) redirect("/admin/indisponible");
  const { erreur } = await searchParams;

  return (
    <section>
      <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
        CMS éditorial - B05
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-brand-navy text-3xl font-semibold">Actualités</h1>
        {hasAdminPermission(access.roles, "articles.write") && (
          <Link
            className="bg-brand-navy rounded-md px-5 py-3 text-sm font-semibold text-white"
            href="/admin/actualites/nouveau"
          >
            Créer un article
          </Link>
        )}
      </div>
      <p className="text-brand-gray mt-3 leading-7">
        Articles enregistrés dans Neon PostgreSQL. Aucun article fictif n&apos;est
        repris depuis la démonstration /demo/b05.
      </p>
      {erreur && (
        <p
          className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm"
          role="alert"
        >
          Action non enregistrée ({erreur}). Vérifiez vos droits, le statut,
          l&apos;unicité de l&apos;adresse et la version de l&apos;article.
        </p>
      )}
      <Card className="mt-7">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-border border-b">
                <th className="p-3">Titre</th>
                <th className="p-3">Statut</th>
                <th className="p-3">Révision</th>
                <th className="p-3">Consulter</th>
              </tr>
            </thead>
            <tbody>
              {result.articles.map((article) => (
                <tr className="border-border border-b" key={article.id}>
                  <td className="p-3 font-medium">{article.title}</td>
                  <td className="p-3">{article.status}</td>
                  <td className="p-3">{article.version}</td>
                  <td className="p-3">
                    <Link
                      className="text-brand-teal-dark underline"
                      href={"/admin/actualites/" + article.id}
                    >
                      Ouvrir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {result.articles.length === 0 && (
            <p className="text-brand-gray p-6 text-sm">
              Aucun article en base sur cet environnement. Vous pouvez créer un
              premier brouillon après validation d&apos;un compte habilité.
            </p>
          )}
        </div>
      </Card>
    </section>
  );
}
