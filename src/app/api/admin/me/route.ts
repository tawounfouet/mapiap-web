import { getAdminAccess } from "@/lib/auth/authorization";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const access = await getAdminAccess("dashboard.read");
  const headers = { "Cache-Control": "private, no-store" };

  if (access.status === "unauthenticated") {
    return Response.json(
      { error: "UNAUTHENTICATED" },
      { status: 401, headers },
    );
  }
  if (access.status === "forbidden") {
    return Response.json({ error: "FORBIDDEN" }, { status: 403, headers });
  }
  if (access.status === "unavailable") {
    return Response.json(
      { error: "SERVICE_UNAVAILABLE" },
      { status: 503, headers },
    );
  }

  return Response.json(
    { displayName: access.displayName, roles: access.roles },
    { headers },
  );
}
