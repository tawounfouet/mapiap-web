import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import {
  CONTACT_PRIORITY_LABELS,
  CONTACT_PRIORITIES,
  CONTACT_STATUS_LABELS,
  CONTACT_TRANSITIONS,
} from "@/features/contact/model/message-workflow";
import {
  getAdminMessage,
  listAdminMessageEvents,
} from "@/features/contact/server/admin-messages";
import { manageMessageAction } from "@/features/contact/server/manage-message-actions";
import { messageManagementConfigured } from "@/features/contact/server/manage-messages";
import { getAdminAccess } from "@/lib/auth/authorization";
import { hasAdminPermission } from "@/lib/auth/permissions";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Demande de contact - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const errorLabels: Record<string, string> = {
  INVALID_INPUT: "La modification est invalide pour le statut actuel.",
  ACCESS_DENIED: "Vous ne disposez pas des droits nécessaires.",
  UNAVAILABLE: "Le service de traitement est temporairement indisponible.",
  CONFLICT: "Le message a été modifié entre-temps. Actualisez la fiche.",
};

export default async function AdminMessageDetails({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erreur?: string; enregistre?: string }>;
}) {
  const access = await getAdminAccess("contacts.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  const { id } = await params;
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();
  const [request, events] = await Promise.all([
    getAdminMessage(id),
    listAdminMessageEvents(id),
  ]);
  if (!request) notFound();

  const { erreur, enregistre } = await searchParams;
  const canManage =
    hasAdminPermission(access.roles, "contacts.manage") &&
    messageManagementConfigured() &&
    request.status !== "archived";

  const to = encodeURIComponent(request.email);
  const subject = encodeURIComponent("Votre demande auprès de MAPIAP");
  const replyHref = "mailto:" + to + "?subject=" + subject;

  return (
    <article className="space-y-6">
      <Link
        className="text-brand-teal-dark text-sm underline"
        href="/admin/messages"
      >
        Retour à la boîte de réception
      </Link>
      <div>
        <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
          Demande de contact
        </p>
        <h1 className="text-brand-navy mt-2 text-3xl font-semibold">
          {request.full_name}
        </h1>
        <p className="text-brand-gray mt-2 text-sm break-all">
          Référence : {request.id}
        </p>
      </div>

      {erreur && (
        <p
          className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm"
          role="alert"
        >
          {errorLabels[erreur] ?? "La modification n'a pas été enregistrée."}
        </p>
      )}
      {enregistre === "1" && (
        <p
          className="rounded-lg border border-green-300 bg-green-50 p-4 text-sm"
          role="status"
        >
          La fiche a été mise à jour et l&apos;historique conservé.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <div className="space-y-6">
          <Card>
            <h2 className="text-brand-navy text-xl font-semibold">
              Contenu de la demande
            </h2>
            <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-brand-gray">Nom</dt>
                <dd className="mt-1 font-medium">{request.full_name}</dd>
              </div>
              <div>
                <dt className="text-brand-gray">E-mail</dt>
                <dd className="mt-1 break-all">{request.email}</dd>
              </div>
              <div>
                <dt className="text-brand-gray">Organisation</dt>
                <dd className="mt-1">
                  {request.organization || "Non renseignée"}
                </dd>
              </div>
              <div>
                <dt className="text-brand-gray">Téléphone</dt>
                <dd className="mt-1">{request.phone || "Non renseigné"}</dd>
              </div>
              <div>
                <dt className="text-brand-gray">Date de réception</dt>
                <dd className="mt-1">
                  {new Date(request.submitted_at).toLocaleString("fr-FR")}
                </dd>
              </div>
              <div>
                <dt className="text-brand-gray">Dernière mise à jour</dt>
                <dd className="mt-1">
                  {new Date(request.updated_at).toLocaleString("fr-FR")}
                </dd>
              </div>
            </dl>
            <section className="border-border mt-6 rounded-lg border p-5">
              <h3 className="text-brand-navy font-semibold">Message</h3>
              <p className="mt-3 leading-7 break-words whitespace-pre-wrap">
                {request.message}
              </p>
            </section>
            <a
              className="text-brand-teal-dark mt-5 inline-flex text-sm font-semibold underline"
              href={replyHref}
            >
              Répondre par e-mail
            </a>
            <p className="text-brand-gray mt-2 text-xs">
              La réponse est préparée dans votre logiciel de messagerie. Elle
              n&apos;est pas envoyée ni suivie automatiquement par MAPIAP.
            </p>
          </Card>

          <Card>
            <h2 className="text-brand-navy text-xl font-semibold">
              Historique du suivi
            </h2>
            {events === null ? (
              <p className="text-brand-gray mt-3 text-sm">
                Historique non disponible. La migration et les droits de lecture
                devront être configurés en environnement de recette.
              </p>
            ) : events.length === 0 ? (
              <p className="text-brand-gray mt-3 text-sm">
                Aucun changement de traitement enregistré pour cette demande.
              </p>
            ) : (
              <ol className="border-border mt-5 space-y-4 border-l-2 pl-5">
                {events.map((event) => (
                  <li key={event.id}>
                    <p className="text-brand-navy font-semibold">
                      {CONTACT_STATUS_LABELS[event.previous_status]} vers{" "}
                      {CONTACT_STATUS_LABELS[event.next_status]}
                    </p>
                    <p className="text-brand-gray mt-1 text-sm">
                      Priorité :{" "}
                      {CONTACT_PRIORITY_LABELS[event.previous_priority]} vers{" "}
                      {CONTACT_PRIORITY_LABELS[event.next_priority]}
                    </p>
                    {event.internal_note && (
                      <p className="mt-2 text-sm break-words whitespace-pre-wrap">
                        {event.internal_note}
                      </p>
                    )}
                    <p className="text-brand-gray mt-1 text-xs">
                      {new Date(event.created_at).toLocaleString("fr-FR")}
                      {event.actor_name ? " - " + event.actor_name : ""}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <h2 className="text-brand-navy text-lg font-semibold">
              Suivi interne
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-brand-gray">Traitement</dt>
                <dd className="mt-1 font-semibold">
                  {CONTACT_STATUS_LABELS[request.status]}
                </dd>
              </div>
              <div>
                <dt className="text-brand-gray">Priorité</dt>
                <dd className="mt-1">
                  {CONTACT_PRIORITY_LABELS[request.priority]}
                </dd>
              </div>
              {request.resolved_at && (
                <div>
                  <dt className="text-brand-gray">Résolution</dt>
                  <dd className="mt-1">
                    {new Date(request.resolved_at).toLocaleString("fr-FR")}
                  </dd>
                </div>
              )}
            </dl>
          </Card>

          <Card>
            <h2 className="text-brand-navy text-lg font-semibold">
              Notification Resend
            </h2>
            <p className="mt-3 text-sm">
              {request.notification_status ?? "En attente de notification"}
            </p>
            <p className="text-brand-gray mt-2 text-xs">
              Le statut de livraison ne détermine pas celui de la demande.
            </p>
          </Card>

          <Card>
            <h2 className="text-brand-navy text-lg font-semibold">
              Mettre à jour le traitement
            </h2>
            {canManage ? (
              <form action={manageMessageAction} className="mt-4 space-y-4">
                <input name="id" type="hidden" value={request.id} />
                <input
                  name="expectedStatus"
                  type="hidden"
                  value={request.status}
                />
                <input
                  name="expectedPriority"
                  type="hidden"
                  value={request.priority}
                />
                <div>
                  <label className="mb-2 block text-sm" htmlFor="next-status">
                    Statut
                  </label>
                  <select
                    className="border-border h-11 w-full rounded-md border px-3 text-sm"
                    defaultValue={request.status}
                    id="next-status"
                    name="nextStatus"
                  >
                    <option value={request.status}>
                      {CONTACT_STATUS_LABELS[request.status]}
                    </option>
                    {CONTACT_TRANSITIONS[request.status].map((status) => (
                      <option key={status} value={status}>
                        {CONTACT_STATUS_LABELS[status]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm" htmlFor="next-priority">
                    Priorité
                  </label>
                  <select
                    className="border-border h-11 w-full rounded-md border px-3 text-sm"
                    defaultValue={request.priority}
                    id="next-priority"
                    name="nextPriority"
                  >
                    {CONTACT_PRIORITIES.map((priority) => (
                      <option key={priority} value={priority}>
                        {CONTACT_PRIORITY_LABELS[priority]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-sm" htmlFor="internal-note">
                    Note interne (facultative)
                  </label>
                  <textarea
                    className="border-border min-h-28 w-full rounded-md border p-3 text-sm"
                    id="internal-note"
                    maxLength={1000}
                    name="internalNote"
                    placeholder="Prochaine action, élément vérifié, suivi..."
                  />
                </div>
                <button
                  className="bg-brand-navy h-11 w-full rounded-md px-4 text-sm font-semibold text-white"
                  type="submit"
                >
                  Enregistrer le suivi
                </button>
              </form>
            ) : (
              <p className="text-brand-gray mt-3 text-sm">
                {request.status === "archived"
                  ? "Cette demande est archivée et son suivi est en lecture seule."
                  : "La modification nécessite le droit de gestion et la connexion de recette dédiée. La consultation reste disponible."}
              </p>
            )}
          </Card>
        </div>
      </div>
    </article>
  );
}
