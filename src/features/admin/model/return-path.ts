const messagePath =
  /^\/admin\/messages\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export function adminReturnPath(value: unknown): string {
  if (
    typeof value === "string" &&
    value === value.trim() &&
    (value === "/admin" ||
      value === "/admin/messages" ||
      messagePath.test(value))
  ) {
    return value;
  }

  return "/admin";
}

export function adminSignInPath(next: unknown): string {
  return (
    "/admin/connexion?" + new URLSearchParams({ next: adminReturnPath(next) })
  );
}
