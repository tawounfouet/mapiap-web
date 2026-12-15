export const ADMIN_ROLES = [
  "admin",
  "editor",
  "reader",
  "contact_reader",
] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_PERMISSIONS = [
  "dashboard.read",
  "articles.read",
  "articles.write",
  "articles.publish",
  "pages.read",
  "pages.write",
  "pages.publish",
  "media.read",
  "media.write",
  "contacts.read",
  "contacts.manage",
  "users.manage",
  "settings.manage",
  "audit.read",
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

const ROLE_PERMISSIONS: Record<AdminRole, readonly AdminPermission[]> = {
  admin: ADMIN_PERMISSIONS,
  editor: [
    "dashboard.read",
    "articles.read",
    "articles.write",
    "pages.read",
    "pages.write",
    "media.read",
    "media.write",
  ],
  reader: ["dashboard.read", "articles.read", "pages.read", "media.read"],
  contact_reader: ["dashboard.read", "contacts.read"],
};

export function isAdminRole(value: unknown): value is AdminRole {
  return (
    typeof value === "string" && ADMIN_ROLES.some((role) => role === value)
  );
}

export function evaluateMembership(
  status: string | null,
  roleValues: readonly unknown[],
): readonly AdminRole[] {
  if (status !== "active") {
    return [];
  }
  return [...new Set(roleValues.filter(isAdminRole))];
}

export function hasAdminPermission(
  roles: readonly AdminRole[],
  permission: AdminPermission,
): boolean {
  return roles.some((role) => ROLE_PERMISSIONS[role].includes(permission));
}
