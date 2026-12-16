import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Mail,
  Search,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminMessageStatusBadge } from "@/components/admin/admin-message-status-badge";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  ADMIN_MESSAGE_STATUSES,
  adminMessageStatusLabel,
  formatAdminDate,
  isAdminMessageStatus,
  type AdminMessageStatus,
} from "@/features/contact/model/admin-message";
import { listAdminMessages } from "@/features/contact/server/admin-messages";
import { getAdminAccess } from "@/lib/auth/authorization";

export const metadata: Metadata = {
  title: "Demandes de contact - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

interface MessagesSearchParams {
  page?: string | string[];
  q?: string | string[];
  status?: string | string[];
}

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function messagesHref({
  page,
  query,
  status,
}: {
  page?: number;
  query: string;
  status?: AdminMessageStatus;
}) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (status) params.set("status", status);
  if (page && page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/admin/messages?${search}` : "/admin/messages";
}

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<MessagesSearchParams>;
}) {
  const access = await getAdminAccess("contacts.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const params = await searchParams;
  const query = firstParam(params.q)?.trim().slice(0, 160) ?? "";
  const rawStatus = firstParam(params.status);
  const status = isAdminMessageStatus(rawStatus) ? rawStatus : undefined;
  const parsedPage = Number.parseInt(firstParam(params.page) ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const result = await listAdminMessages({ page, query, status });
  if (!result) redirect("/admin/indisponible");

  const pageCount = Math.max(1, Math.ceil(result.total / result.pageSize));
  if (result.total > 0 && result.page > pageCount) {
    redirect(messagesHref({ page: pageCount, query, status }));
  }

  const hasFilters = Boolean(query || status);
  const firstResult =
    result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const lastResult = Math.min(result.page * result.pageSize, result.total);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        description="Consultez les demandes enregistrées dans Neon. La recherche porte sur le nom, l'adresse e-mail et l'organisation."
        eyebrow="Relation cabinet"
        title="Demandes de contact"
      />

      <section className="border-border rounded-2xl border bg-white p-4 shadow-[var(--mapiap-shadow-xs)] sm:p-5">
        <form className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_15rem_auto] lg:items-end">
          <div>
            <label
              className="text-brand-navy mb-2 block text-sm font-semibold"
              htmlFor="admin-message-search"
            >
              Rechercher
            </label>
            <div className="relative">
              <Search
                aria-hidden
                className="text-brand-gray absolute top-1/2 left-3.5 -translate-y-1/2"
                size={18}
              />
              <input
                className="border-border text-brand-navy placeholder:text-brand-gray-light focus:border-brand-teal focus:ring-brand-teal/20 min-h-11 w-full rounded-xl border bg-white pr-4 pl-11 outline-none focus:ring-2"
                defaultValue={query}
                id="admin-message-search"
                maxLength={160}
                name="q"
                placeholder="Nom, e-mail ou organisation"
                type="search"
              />
            </div>
          </div>

          <div>
            <label
              className="text-brand-navy mb-2 block text-sm font-semibold"
              htmlFor="admin-message-status"
            >
              Statut
            </label>
            <select
              className="border-border text-brand-navy focus:border-brand-teal focus:ring-brand-teal/20 min-h-11 w-full rounded-xl border bg-white px-3.5 outline-none focus:ring-2"
              defaultValue={status ?? ""}
              id="admin-message-status"
              name="status"
            >
              <option value="">Tous les statuts</option>
              {ADMIN_MESSAGE_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {adminMessageStatusLabel(value)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              className="bg-brand-teal-dark hover:bg-brand-navy inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white transition-colors"
              type="submit"
            >
              Filtrer
            </button>
            {hasFilters ? (
              <Link
                className="border-border text-brand-navy hover:bg-surface-muted inline-flex min-h-11 items-center justify-center rounded-xl border px-4 text-sm font-semibold"
                href="/admin/messages"
              >
                Effacer
              </Link>
            ) : null}
          </div>
        </form>
      </section>

      <section className="border-border overflow-hidden rounded-2xl border bg-white shadow-[var(--mapiap-shadow-xs)]">
        <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-brand-navy font-semibold">
              {result.total.toLocaleString("fr-FR")} demande
              {result.total > 1 ? "s" : ""}
            </h2>
            <p className="text-brand-gray mt-1 text-xs">
              Triées de la plus récente à la plus ancienne.
            </p>
          </div>
          {result.total > 0 ? (
            <p className="text-brand-gray text-xs tabular-nums">
              Résultats {firstResult} à {lastResult}
            </p>
          ) : null}
        </div>

        {result.items.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <span className="bg-brand-teal/10 text-brand-teal-dark mx-auto flex size-12 items-center justify-center rounded-2xl">
              <Mail aria-hidden size={22} />
            </span>
            <h2 className="text-brand-navy mt-5 text-lg font-semibold">
              {hasFilters
                ? "Aucune demande ne correspond aux filtres"
                : "Aucune demande enregistrée"}
            </h2>
            <p className="text-brand-gray mx-auto mt-2 max-w-md text-sm leading-6">
              {hasFilters
                ? "Modifiez la recherche ou réinitialisez les filtres pour afficher davantage de résultats."
                : "Les demandes reçues depuis le formulaire du site apparaîtront ici."}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-surface-muted text-brand-gray text-xs font-semibold tracking-wide uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Contact</th>
                    <th className="px-5 py-3.5">Organisation</th>
                    <th className="px-5 py-3.5">Demande</th>
                    <th className="px-5 py-3.5">Notification</th>
                    <th className="px-5 py-3.5">Date</th>
                    <th className="px-5 py-3.5 text-right">Accès</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {result.items.map((message) => (
                    <tr className="hover:bg-surface-muted/70" key={message.id}>
                      <td className="px-5 py-4">
                        <p className="text-brand-navy max-w-[14rem] truncate font-semibold">
                          {message.full_name}
                        </p>
                        <p className="text-brand-gray mt-1 max-w-[14rem] truncate text-xs">
                          {message.email}
                        </p>
                      </td>
                      <td className="text-brand-gray max-w-[14rem] truncate px-5 py-4">
                        {message.organization || "Non renseignée"}
                      </td>
                      <td className="px-5 py-4">
                        <AdminMessageStatusBadge status={message.status} />
                      </td>
                      <td className="px-5 py-4">
                        <AdminMessageStatusBadge
                          status={message.notification_status}
                          type="notification"
                        />
                      </td>
                      <td className="text-brand-gray px-5 py-4 text-xs whitespace-nowrap">
                        {formatAdminDate(message.submitted_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          aria-label={`Consulter la demande de ${message.full_name}`}
                          className="text-brand-teal-dark inline-flex min-h-10 items-center gap-1.5 font-semibold hover:underline"
                          href={`/admin/messages/${message.id}`}
                        >
                          Consulter
                          <ArrowRight aria-hidden size={15} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 md:hidden">
              {result.items.map((message) => (
                <article className="p-5" key={message.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-brand-navy flex items-center gap-2 font-semibold">
                        <UserRound aria-hidden className="shrink-0" size={16} />
                        <span className="truncate">{message.full_name}</span>
                      </p>
                      <p className="text-brand-gray mt-1 truncate text-xs">
                        {message.email}
                      </p>
                    </div>
                    <AdminMessageStatusBadge status={message.status} />
                  </div>
                  <div className="text-brand-gray mt-4 space-y-2 text-xs">
                    <p className="flex items-center gap-2">
                      <Building2 aria-hidden size={15} />
                      <span className="truncate">
                        {message.organization || "Organisation non renseignée"}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <CalendarDays aria-hidden size={15} />
                      {formatAdminDate(message.submitted_at)}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <AdminMessageStatusBadge
                      status={message.notification_status}
                      type="notification"
                    />
                    <Link
                      className="text-brand-teal-dark inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold"
                      href={`/admin/messages/${message.id}`}
                    >
                      Consulter
                      <ArrowRight aria-hidden size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {pageCount > 1 ? (
          <nav
            aria-label="Pagination des demandes"
            className="border-t border-slate-100 px-5 py-4"
          >
            <div className="flex items-center justify-between gap-4">
              {result.page > 1 ? (
                <Link
                  className="border-border text-brand-navy hover:bg-surface-muted inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold"
                  href={messagesHref({
                    page: result.page - 1,
                    query,
                    status,
                  })}
                >
                  <ArrowLeft aria-hidden size={15} />
                  Précédent
                </Link>
              ) : (
                <span />
              )}
              <p className="text-brand-gray text-xs tabular-nums">
                Page {result.page} sur {pageCount}
              </p>
              {result.page < pageCount ? (
                <Link
                  className="border-border text-brand-navy hover:bg-surface-muted inline-flex min-h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold"
                  href={messagesHref({
                    page: result.page + 1,
                    query,
                    status,
                  })}
                >
                  Suivant
                  <ArrowRight aria-hidden size={15} />
                </Link>
              ) : (
                <span />
              )}
            </div>
          </nav>
        ) : null}
      </section>
    </div>
  );
}
