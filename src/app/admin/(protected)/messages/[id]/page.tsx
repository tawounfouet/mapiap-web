import type { Metadata } from "next";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Mail,
  MessageSquareText,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AdminMessageStatusBadge } from "@/components/admin/admin-message-status-badge";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  adminPriorityLabel,
  formatAdminDate,
} from "@/features/contact/model/admin-message";
import { getAdminMessage } from "@/features/contact/server/admin-messages";
import { getAdminAccess } from "@/lib/auth/authorization";

export const metadata: Metadata = {
  title: "Demande de contact - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

function DetailItem({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof UserRound;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-brand-gray flex items-center gap-2 text-xs font-semibold tracking-wide uppercase">
        <Icon aria-hidden size={15} />
        {label}
      </dt>
      <dd className="text-brand-navy mt-2 text-sm font-medium break-words">
        {children}
      </dd>
    </div>
  );
}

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
    <div className="space-y-8">
      <Link
        className="text-brand-teal-dark inline-flex min-h-10 items-center gap-2 text-sm font-semibold hover:underline"
        href="/admin/messages"
      >
        <ArrowLeft aria-hidden size={16} />
        Retour aux demandes
      </Link>

      <AdminPageHeader
        actions={
          <a
            className="bg-brand-teal-dark hover:bg-brand-navy inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors"
            href={`mailto:${request.email}`}
          >
            <Mail aria-hidden size={16} />
            Répondre par e-mail
          </a>
        }
        description={`Reçue le ${formatAdminDate(request.submitted_at)}. La consultation de cette fiche est réservée aux comptes habilités.`}
        eyebrow="Demande de contact"
        title={request.full_name}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(20rem,0.8fr)]">
        <div className="space-y-6">
          <section className="border-border rounded-2xl border bg-white p-5 shadow-[var(--mapiap-shadow-xs)] sm:p-6">
            <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-brand-navy text-lg font-semibold">
                  Coordonnées du demandeur
                </h2>
                <p className="text-brand-gray mt-1 text-sm">
                  Informations transmises depuis le formulaire du site.
                </p>
              </div>
              <AdminMessageStatusBadge status={request.status} />
            </div>

            <dl className="mt-6 grid gap-6 sm:grid-cols-2">
              <DetailItem icon={UserRound} label="Nom complet">
                {request.full_name}
              </DetailItem>
              <DetailItem icon={Mail} label="Adresse e-mail">
                <a
                  className="text-brand-teal-dark underline underline-offset-4"
                  href={`mailto:${request.email}`}
                >
                  {request.email}
                </a>
              </DetailItem>
              <DetailItem icon={Building2} label="Organisation">
                {request.organization || "Non renseignée"}
              </DetailItem>
              <DetailItem icon={Phone} label="Téléphone">
                {request.phone ? (
                  <a
                    className="text-brand-teal-dark underline underline-offset-4"
                    href={`tel:${request.phone}`}
                  >
                    {request.phone}
                  </a>
                ) : (
                  "Non renseigné"
                )}
              </DetailItem>
            </dl>
          </section>

          <section className="border-border rounded-2xl border bg-white p-5 shadow-[var(--mapiap-shadow-xs)] sm:p-6">
            <div className="flex items-start gap-3">
              <span className="bg-brand-teal/10 text-brand-teal-dark flex size-10 shrink-0 items-center justify-center rounded-xl">
                <MessageSquareText aria-hidden size={19} />
              </span>
              <div>
                <h2 className="text-brand-navy text-lg font-semibold">
                  Message
                </h2>
                <p className="text-brand-gray mt-1 text-sm">
                  Contenu complet transmis par le demandeur.
                </p>
              </div>
            </div>
            <p className="text-brand-navy bg-surface-muted border-border mt-5 rounded-xl border p-5 leading-7 break-words whitespace-pre-wrap">
              {request.message}
            </p>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="border-border rounded-2xl border bg-white p-5 shadow-[var(--mapiap-shadow-xs)]">
            <h2 className="text-brand-navy font-semibold">Suivi technique</h2>
            <dl className="mt-5 space-y-5">
              <div>
                <dt className="text-brand-gray text-xs font-semibold tracking-wide uppercase">
                  Statut de la demande
                </dt>
                <dd className="mt-2">
                  <AdminMessageStatusBadge status={request.status} />
                </dd>
              </div>
              <div>
                <dt className="text-brand-gray text-xs font-semibold tracking-wide uppercase">
                  Notification envoyée au cabinet
                </dt>
                <dd className="mt-2">
                  <AdminMessageStatusBadge
                    status={request.notification_status}
                    type="notification"
                  />
                </dd>
              </div>
              <div>
                <dt className="text-brand-gray text-xs font-semibold tracking-wide uppercase">
                  Accusé de réception
                </dt>
                <dd className="mt-2">
                  <AdminMessageStatusBadge
                    emptyLabel="Aucun accusé de réception"
                    status={request.receipt_status}
                    type="notification"
                  />
                </dd>
              </div>
            </dl>
          </section>

          <section className="border-border rounded-2xl border bg-white p-5 shadow-[var(--mapiap-shadow-xs)]">
            <h2 className="text-brand-navy font-semibold">Traçabilité</h2>
            <dl className="mt-5 space-y-5">
              <DetailItem icon={CalendarDays} label="Date de réception">
                {formatAdminDate(request.submitted_at)}
              </DetailItem>
              <DetailItem icon={Clock3} label="Dernière mise à jour">
                {formatAdminDate(request.updated_at)}
              </DetailItem>
              <DetailItem icon={CheckCircle2} label="Priorité">
                {adminPriorityLabel(request.priority)}
              </DetailItem>
              <DetailItem icon={ShieldCheck} label="Consentement">
                Notice acceptée, version {request.privacy_notice_version}
              </DetailItem>
            </dl>
          </section>

          <section className="border-border rounded-2xl border bg-white p-5 shadow-[var(--mapiap-shadow-xs)]">
            <h2 className="text-brand-navy font-semibold">Référence</h2>
            <p className="text-brand-gray mt-3 font-mono text-xs leading-5 break-all">
              {request.id}
            </p>
            <p className="text-brand-gray mt-3 text-xs">
              Source :{" "}
              {request.source === "mapiap-web" ? "Site MAPIAP" : request.source}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
