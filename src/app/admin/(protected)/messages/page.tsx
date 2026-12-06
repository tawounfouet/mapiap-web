import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import {
  CONTACT_PRIORITY_LABELS,
  CONTACT_PRIORITIES,
  CONTACT_STATUS_LABELS,
  CONTACT_STATUSES,
  isContactPriority,
  isContactStatus,
  normalizedMessageSearch,
} from "@/features/contact/model/message-workflow";
import {
  listAdminMessages,
  type MessageFilters,
} from "@/features/contact/server/admin-messages";
import { getAdminAccess } from "@/lib/auth/authorization";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Messages - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const messageCounts = [
  ["all", "Tous les messages"],
  ["new", "Nouveaux"],
  ["in_progress", "En traitement"],
  ["resolved", "Résolus"],
] as const;

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<MessageFilters>;
}) {
  const access = await getAdminAccess("contacts.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const requested = await searchParams;
  const filters = {
    q: normalizedMessageSearch(requested.q),
    status: isContactStatus(requested.status) ? requested.status : "",
    priority: isContactPriority(requested.priority) ? requested.priority : "",
    page: requested.page,
  };
  const result = await listAdminMessages(filters);
  if (!result) redirect("/admin/indisponible");

  const linkToPage = (page: number) => {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.status) params.set("status", filters.status);
    if (filters.priority) params.set("priority", filters.priority);
    params.set("page", String(page));
    return "/admin/messages?" + params.toString();
  };

  return (
    <section>
      <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
        Boîte de réception du cabinet
      </p>
      <h1 className="text-brand-navy mt-2 text-3xl font-semibold">Messages</h1>
      <p className="text-brand-gray mt-2 leading-7">
        Retrouvez et suivez toutes les demandes reçues depuis le formulaire
        public MAPIAP. Le traitement des demandes est distinct de la livraison
        des notifications Resend.
      </p>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {messageCounts.map(([key, label]) => (
          <Card className="p-4" key={key}>
            <p className="text-brand-gray text-sm">{label}</p>
            <p className="text-brand-navy mt-2 text-2xl font-semibold">
              {result.stats[key]}
            </p>
          </Card>
        ))}
      </div>

      <Card className="mt-6">
        <h2 className="text-brand-navy text-lg font-semibold">
          Rechercher et filtrer
        </h2>
        <form
          className="mt-4 grid gap-4 md:grid-cols-[minmax(0,2fr)_1fr_1fr_auto]"
          method="get"
        >
          <div>
            <label
              className="text-brand-gray mb-2 block text-sm"
              htmlFor="message-search"
            >
              Nom, e-mail, organisation ou contenu
            </label>
            <input
              className="border-border h-11 w-full rounded-md border px-3 text-sm"
              defaultValue={filters.q}
              id="message-search"
              maxLength={120}
              name="q"
              placeholder="Rechercher une demande"
              type="search"
            />
          </div>
          <div>
            <label
              className="text-brand-gray mb-2 block text-sm"
              htmlFor="message-status"
            >
              Statut
            </label>
            <select
              className="border-border h-11 w-full rounded-md border px-3 text-sm"
              defaultValue={filters.status}
              id="message-status"
              name="status"
            >
              <option value="">Tous les statuts</option>
              {CONTACT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {CONTACT_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="text-brand-gray mb-2 block text-sm"
              htmlFor="message-priority"
            >
              Priorité
            </label>
            <select
              className="border-border h-11 w-full rounded-md border px-3 text-sm"
              defaultValue={filters.priority}
              id="message-priority"
              name="priority"
            >
              <option value="">Toutes les priorités</option>
              {CONTACT_PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {CONTACT_PRIORITY_LABELS[priority]}
                </option>
              ))}
            </select>
          </div>
          <button
            className="bg-brand-navy h-11 self-end rounded-md px-5 text-sm font-semibold text-white"
            type="submit"
          >
            Filtrer
          </button>
        </form>
      </Card>

      <Card className="mt-6 p-0">
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-6 py-4">
          <h2 className="text-brand-navy font-semibold">
            Demandes enregistrées
          </h2>
          <p className="text-brand-gray text-sm">
            {result.total} résultat(s), page {result.page} sur {result.pages}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-surface-muted text-brand-navy">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Message</th>
                <th className="p-4">Traitement</th>
                <th className="p-4">Priorité</th>
                <th className="p-4">Notification</th>
                <th className="p-4">Détail</th>
              </tr>
            </thead>
            <tbody>
              {result.items.map((item) => (
                <tr className="border-border border-t align-top" key={item.id}>
                  <td className="p-4 whitespace-nowrap">
                    {new Date(item.submitted_at).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="p-4">
                    <p className="font-semibold">{item.full_name}</p>
                    <p className="text-brand-gray mt-1 text-xs break-all">
                      {item.email}
                    </p>
                  </td>
                  <td className="text-brand-gray max-w-64 p-4">
                    <p className="line-clamp-2 break-words">{item.message}</p>
                  </td>
                  <td className="p-4 whitespace-nowrap">
                    {CONTACT_STATUS_LABELS[item.status]}
                  </td>
                  <td className="p-4">
                    {CONTACT_PRIORITY_LABELS[item.priority]}
                  </td>
                  <td className="p-4">
                    {item.notification_status ?? "En attente"}
                  </td>
                  <td className="p-4">
                    <Link
                      className="text-brand-teal-dark font-semibold underline"
                      href={"/admin/messages/" + item.id}
                    >
                      Ouvrir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {result.items.length === 0 && (
            <p className="text-brand-gray p-6 text-sm">
              Aucun message ne correspond à ces critères.
            </p>
          )}
        </div>
        <nav
          aria-label="Pagination des messages"
          className="border-border flex items-center justify-between gap-3 border-t px-6 py-4"
        >
          {result.page > 1 ? (
            <Link
              className="text-brand-teal-dark text-sm underline"
              href={linkToPage(result.page - 1)}
            >
              Page précédente
            </Link>
          ) : (
            <span className="text-brand-gray text-sm">Début de liste</span>
          )}
          <span className="text-brand-gray text-sm">
            {result.items.length} message(s) affiché(s)
          </span>
          {result.page < result.pages ? (
            <Link
              className="text-brand-teal-dark text-sm underline"
              href={linkToPage(result.page + 1)}
            >
              Page suivante
            </Link>
          ) : (
            <span className="text-brand-gray text-sm">Fin de liste</span>
          )}
        </nav>
      </Card>
      <p className="text-brand-gray mt-4 text-xs">
        Périmètre : demandes issues du formulaire du site, et non
        l&apos;ensemble des e-mails présents dans la boîte IONOS.
      </p>
    </section>
  );
}
