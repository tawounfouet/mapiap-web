import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { MediaManager } from "@/features/media/components/media-manager";
import { listMedia } from "@/features/media/server/media-service";
import { getAdminAccess } from "@/lib/auth/authorization";
import { hasAdminPermission } from "@/lib/auth/permissions";

export const metadata: Metadata = {
  title: "Médiathèque - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const access = await getAdminAccess("media.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const result = await listMedia();
  if (!result.ok) redirect("/admin/indisponible");

  return (
    <section>
      <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
        Médias et documents
      </p>
      <h1 className="text-brand-navy mt-2 text-3xl font-semibold">
        Médiathèque
      </h1>
      <p className="text-brand-gray mt-2 max-w-3xl leading-7">
        Import sécurisé de documents et visuels. Les brouillons restent privés
        jusqu&apos;à une publication expressément approuvée.
      </p>
      <MediaManager
        initialItems={result.items}
        canUpload={hasAdminPermission(access.roles, "media.write")}
        canPublish={hasAdminPermission(access.roles, "media.publish")}
        canUploadDocuments={hasAdminPermission(
          access.roles,
          "media.documents.write",
        )}
      />
    </section>
  );
}
