export const ADMIN_MESSAGE_STATUSES = [
  "new",
  "to_review",
  "in_progress",
  "resolved",
  "archived",
] as const;

export type AdminMessageStatus = (typeof ADMIN_MESSAGE_STATUSES)[number];

const STATUS_LABELS: Record<AdminMessageStatus, string> = {
  new: "Nouveau",
  to_review: "À examiner",
  in_progress: "En cours",
  resolved: "Traité",
  archived: "Archivé",
};

const NOTIFICATION_STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  leased: "En cours d'envoi",
  retry_pending: "Nouvel essai planifié",
  accepted: "Accepté par Resend",
  delivered: "Distribué",
  failed: "Échec",
  unknown: "À vérifier",
  bounced: "Rejeté",
  suppressed: "Non envoyé",
};

export function isAdminMessageStatus(
  value: unknown,
): value is AdminMessageStatus {
  return (
    typeof value === "string" &&
    ADMIN_MESSAGE_STATUSES.some((status) => status === value)
  );
}

export function adminMessageStatusLabel(status: string) {
  return isAdminMessageStatus(status) ? STATUS_LABELS[status] : status;
}

export function notificationStatusLabel(status: string | null) {
  if (!status) return "En attente";
  return NOTIFICATION_STATUS_LABELS[status] ?? status;
}

export function adminPriorityLabel(priority: string) {
  if (priority === "low") return "Basse";
  if (priority === "normal") return "Normale";
  if (priority === "high") return "Haute";
  return priority;
}

export function formatAdminDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date indisponible";

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(date);
}

export function initialsFromDisplayName(displayName: string) {
  const initials = displayName
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toLocaleUpperCase("fr-FR") ?? "")
    .join("");

  return initials || "MA";
}
