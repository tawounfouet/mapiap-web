export const CONTACT_STATUSES = [
  "new",
  "to_review",
  "in_progress",
  "resolved",
  "archived",
] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const CONTACT_PRIORITIES = ["low", "normal", "high"] as const;
export type ContactPriority = (typeof CONTACT_PRIORITIES)[number];

export const CONTACT_STATUS_LABELS: Record<ContactStatus, string> = {
  new: "Nouveau",
  to_review: "À examiner",
  in_progress: "En traitement",
  resolved: "Résolu",
  archived: "Archivé",
};

export const CONTACT_PRIORITY_LABELS: Record<ContactPriority, string> = {
  low: "Basse",
  normal: "Normale",
  high: "Haute",
};

export const CONTACT_TRANSITIONS: Record<
  ContactStatus,
  readonly ContactStatus[]
> = {
  new: ["to_review", "in_progress", "archived"],
  to_review: ["in_progress", "archived"],
  in_progress: ["to_review", "resolved", "archived"],
  resolved: ["in_progress", "archived"],
  archived: [],
};

export function isContactStatus(value: unknown): value is ContactStatus {
  return (
    typeof value === "string" && CONTACT_STATUSES.some((item) => item === value)
  );
}

export function isContactPriority(value: unknown): value is ContactPriority {
  return (
    typeof value === "string" &&
    CONTACT_PRIORITIES.some((item) => item === value)
  );
}

export function canTransitionContact(
  from: ContactStatus,
  to: ContactStatus,
): boolean {
  return from === to || CONTACT_TRANSITIONS[from].includes(to);
}

export function normalizedMessageSearch(value: unknown): string {
  return typeof value === "string" ? value.trim().slice(0, 120) : "";
}

export function normalizedMessagePage(value: unknown): number {
  const page =
    typeof value === "string" && /^\d+$/.test(value) ? Number(value) : 1;
  return Number.isSafeInteger(page) && page >= 1 && page <= 10000 ? page : 1;
}
