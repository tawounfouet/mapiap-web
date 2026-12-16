import type { Metadata } from "next";
import {
  ArrowRight,
  CircleCheckBig,
  Clock3,
  Inbox,
  MailPlus,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminMetricCard } from "@/components/admin/admin-metric-card";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminRecentMessages } from "@/components/admin/admin-recent-messages";
import { getAdminMessageDashboard } from "@/features/contact/server/admin-messages";
import { getAdminAccess } from "@/lib/auth/authorization";

export const metadata: Metadata = {
  title: "Tableau de bord - Administration",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

function ContactsUnavailable() {
  return (
    <section className="border-border mt-8 rounded-2xl border bg-white p-8 text-center shadow-[var(--mapiap-shadow-xs)]">
      <span className="bg-brand-teal/10 text-brand-teal-dark mx-auto flex size-12 items-center justify-center rounded-2xl">
        <ShieldCheck aria-hidden size={23} />
      </span>
      <h2 className="text-brand-navy mt-5 text-xl font-semibold">
        Espace sécurisé actif
      </h2>
      <p className="text-brand-gray mx-auto mt-2 max-w-xl leading-7">
        Votre compte est autorisé à accéder à l’administration. Aucun module
        métier supplémentaire n’est actuellement disponible pour vos droits.
      </p>
    </section>
  );
}

export default async function AdminDashboard() {
  const access = await getAdminAccess("contacts.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "unavailable") redirect("/admin/indisponible");

  if (access.status === "forbidden") {
    return (
      <>
        <AdminPageHeader
          description="Retrouvez ici les modules opérationnels correspondant à vos habilitations."
          eyebrow="Espace sécurisé"
          title="Tableau de bord"
        />
        <ContactsUnavailable />
      </>
    );
  }

  const dashboard = await getAdminMessageDashboard();
  if (!dashboard) redirect("/admin/indisponible");

  const { summary, recent } = dashboard;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        actions={
          <Link
            className="bg-brand-teal-dark hover:bg-brand-navy inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-white transition-colors"
            href="/admin/messages"
          >
            Toutes les demandes
            <ArrowRight aria-hidden size={16} />
          </Link>
        }
        description="Suivez les demandes reçues depuis le formulaire du site et accédez rapidement à leur contenu complet."
        eyebrow="Vue d'ensemble"
        title={`Bonjour ${access.displayName}`}
      />

      <section
        aria-label="Indicateurs des demandes"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <AdminMetricCard
          detail="Toutes les demandes conservées et accessibles."
          icon={Inbox}
          label="Total des demandes"
          value={summary.total}
        />
        <AdminMetricCard
          detail="Demandes reçues qui attendent une première lecture."
          icon={MailPlus}
          label="Nouvelles"
          tone="teal"
          value={summary.new}
        />
        <AdminMetricCard
          detail="Demandes dont le traitement est en cours."
          icon={Clock3}
          label="En cours"
          tone="amber"
          value={summary.inProgress}
        />
        <AdminMetricCard
          detail="Demandes dont le traitement a été finalisé."
          icon={CircleCheckBig}
          label="Traitées"
          tone="green"
          value={summary.resolved}
        />
      </section>

      <AdminRecentMessages messages={recent} />
    </div>
  );
}
