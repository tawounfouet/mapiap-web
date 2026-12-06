import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { listAdminMessages } from "@/features/contact/server/admin-messages";
import { getAdminAccess } from "@/lib/auth/authorization";

export const metadata: Metadata = {
  title: "Messages - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const access = await getAdminAccess("contacts.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const messages = await listAdminMessages();
  if (!messages) redirect("/admin/indisponible");

  return (
    <section>
      <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
        Demandes du cabinet
      </p>
      <h1 className="text-brand-navy mt-2 text-3xl font-semibold">Messages</h1>
      <p className="text-brand-gray mt-2 leading-7">
        Demandes enregistrées dans Neon. Le statut du contact et celui de la
        notification Resend sont suivis séparément.
      </p>
      <div className="border-border mt-8 overflow-x-auto rounded-lg border bg-white">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="bg-surface-muted text-brand-navy">
            <tr>
              <th className="p-4">Date</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Demande</th>
              <th className="p-4">Notification</th>
              <th className="p-4">Consulter</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((item) => (
              <tr className="border-border border-t" key={item.id}>
                <td className="p-4">
                  {new Date(item.submitted_at).toLocaleDateString("fr-FR")}
                </td>
                <td className="p-4 font-medium">{item.full_name}</td>
                <td className="p-4">{item.status}</td>
                <td className="p-4">
                  {item.notification_status ?? "En attente"}
                </td>
                <td className="p-4">
                  <Link
                    className="text-brand-teal-dark underline"
                    href={"/admin/messages/" + item.id}
                  >
                    Voir
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {messages.length === 0 && (
          <p className="text-brand-gray p-6">
            Aucune demande enregistrée pour le moment.
          </p>
        )}
      </div>
    </section>
  );
}
