import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { EditorialForm } from "@/features/editorial/components/editorial-form";
import { getEditorialArticle } from "@/features/editorial/server/editorial-service";
import { getAdminAccess } from "@/lib/auth/authorization";
import { hasAdminPermission } from "@/lib/auth/permissions";

export const metadata: Metadata = {
  title: "Article - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function EditArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getAdminAccess("articles.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const { id } = await params;
  const result = await getEditorialArticle(id);
  if (!result.ok) {
    if (result.status === 404 || result.status === 400) notFound();
    redirect("/admin/indisponible");
  }

  return (
    <EditorialForm
      article={result.article}
      canWrite={hasAdminPermission(access.roles, "articles.write")}
      canPublish={hasAdminPermission(access.roles, "articles.publish")}
    />
  );
}
