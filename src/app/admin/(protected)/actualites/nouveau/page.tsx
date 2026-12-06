import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { EditorialForm } from "@/features/editorial/components/editorial-form";
import { getAdminAccess } from "@/lib/auth/authorization";

export const metadata: Metadata = {
  title: "Nouvel article - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function NewArticlePage() {
  const access = await getAdminAccess("articles.write");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  return <EditorialForm canPublish={false} canWrite />;
}
