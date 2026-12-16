import { ArrowRight, CalendarDays, Mail, UserRound } from "lucide-react";
import Link from "next/link";

import { AdminMessageStatusBadge } from "@/components/admin/admin-message-status-badge";
import { formatAdminDate } from "@/features/contact/model/admin-message";
import type { AdminMessageRow } from "@/features/contact/server/admin-messages";

export function AdminRecentMessages({
  messages,
}: {
  messages: readonly AdminMessageRow[];
}) {
  return (
    <section className="border-border overflow-hidden rounded-2xl border bg-white shadow-[var(--mapiap-shadow-xs)]">
      <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="bg-brand-teal/10 text-brand-teal-dark flex size-10 shrink-0 items-center justify-center rounded-xl">
            <Mail aria-hidden size={19} />
          </span>
          <div>
            <h2 className="text-brand-navy font-semibold">
              Dernières demandes
            </h2>
            <p className="text-brand-gray mt-1 text-sm">
              Messages les plus récemment enregistrés.
            </p>
          </div>
        </div>
        <Link
          className="text-brand-teal-dark inline-flex min-h-11 items-center gap-2 text-sm font-semibold hover:underline"
          href="/admin/messages"
        >
          Voir toutes les demandes
          <ArrowRight aria-hidden size={16} />
        </Link>
      </div>

      {messages.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-brand-navy font-semibold">
            Aucune demande enregistrée
          </p>
          <p className="text-brand-gray mt-2 text-sm">
            Les prochaines demandes reçues via le formulaire apparaîtront ici.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="bg-surface-muted text-brand-gray text-xs font-semibold tracking-wide uppercase">
                <tr>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Organisation</th>
                  <th className="px-5 py-3.5">Statut</th>
                  <th className="px-5 py-3.5">Reçue le</th>
                  <th className="px-5 py-3.5 text-right">Accès</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {messages.map((message) => (
                  <tr className="hover:bg-surface-muted/70" key={message.id}>
                    <td className="px-5 py-4">
                      <p className="text-brand-navy font-semibold">
                        {message.full_name}
                      </p>
                      <p className="text-brand-gray mt-1 max-w-[16rem] truncate text-xs">
                        {message.email}
                      </p>
                    </td>
                    <td className="text-brand-gray px-5 py-4">
                      {message.organization || "Non renseignée"}
                    </td>
                    <td className="px-5 py-4">
                      <AdminMessageStatusBadge status={message.status} />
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
            {messages.map((message) => (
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
                <p className="text-brand-gray mt-4 flex items-center gap-2 text-xs">
                  <CalendarDays aria-hidden size={15} />
                  {formatAdminDate(message.submitted_at)}
                </p>
                <Link
                  className="text-brand-teal-dark mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold"
                  href={`/admin/messages/${message.id}`}
                >
                  Consulter la demande
                  <ArrowRight aria-hidden size={15} />
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
