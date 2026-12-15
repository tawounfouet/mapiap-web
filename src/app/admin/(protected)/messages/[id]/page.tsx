import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getAdminMessage } from "@/features/contact/server/admin-messages";
import { getAdminAccess } from "@/lib/auth/authorization";

export const metadata: Metadata = {
  title: "Demande de contact - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminMessageDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const access = await getAdminAccess("contacts.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const request = await getAdminMessage(id);
  if (!request) notFound();

  return (
    <article className="border-border max-w-3xl rounded-xl border bg-white p-8">
      <Link
        className="text-brand-teal-dark text-sm underline"
        href="/admin/messages"
      >
        Retour aux messages
      </Link>
      <h1 className="text-brand-navy mt-6 text-2xl font-semibold">
        Demande de contact
      </h1>
      <p className="text-brand-gray mt-2 text-sm">Référence : {request.id}</p>
      <dl className="mt-8 grid gap-5 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-brand-gray">Nom</dt>
          <dd className="mt-1 font-medium">{request.full_name}</dd>
        </div>
        <div>
          <dt className="text-brand-gray">Email</dt>
          <dd className="mt-1 break-all">{request.email}</dd>
        </div>
        <div>
          <dt className="text-brand-gray">Organisation</dt>
          <dd className="mt-1">{request.organization || "Non renseignée"}</dd>
        </div>
        <div>
          <dt className="text-brand-gray">Téléphone</dt>
          <dd className="mt-1">{request.phone || "Non renseigné"}</dd>
        </div>
        <div>
          <dt className="text-brand-gray">Statut de la demande</dt>
          <dd className="mt-1">{request.status}</dd>
        </div>
        <div>
          <dt className="text-brand-gray">Notification interne</dt>
          <dd className="mt-1">
            {request.notification_status || "En attente"}
          </dd>
        </div>
        <div>
          <dt className="text-brand-gray">Accusé de réception au demandeur</dt>
          <dd className="mt-1">
            {request.receipt_status || "Aucun accusé de réception"}
          </dd>
        </div>
      </dl>
      <section className="border-border mt-8 rounded-lg border p-5">
        <h2 className="text-brand-navy font-semibold">Message</h2>
        <p className="mt-3 leading-7 break-words whitespace-pre-wrap">
          {request.message}
        </p>
      </section>
    </article>
  );
}
