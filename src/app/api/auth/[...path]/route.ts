import type { NextRequest } from "next/server";

import { getManagedAuth } from "@/lib/auth/server";

export const runtime = "nodejs";

type AuthRouteContext = { params: Promise<{ path: string[] }> };
type AuthMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function forward(
  method: AuthMethod,
  request: NextRequest,
  context: AuthRouteContext,
) {
  // Only the approved first administrator can request a passwordless link
  // on this non-production Neon branch. No account discovery or PII in logs.
  const { path } = await context.params;
  if (method === "POST" && path.join("/") === "sign-in/magic-link") {
    if (
      process.env.VERCEL_ENV === "production" ||
      process.env.MAPIAP_AUTHZ_NEON_BRANCH_ID !== "br-tiny-lab-bgnhrra9" ||
      !process.env.MAPIAP_FIRST_ADMIN_EMAIL
    ) {
      return Response.json(
        { error: "ACTIVATION_UNAVAILABLE" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    let email = "";
    try {
      const body: unknown = await request.clone().json();
      if (body && typeof body === "object" && "email" in body) {
        const candidate = body.email;
        email =
          typeof candidate === "string" ? candidate.trim().toLowerCase() : "";
      }
    } catch {
      return Response.json(
        { error: "INVALID_REQUEST" },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    if (email !== process.env.MAPIAP_FIRST_ADMIN_EMAIL.trim().toLowerCase()) {
      // Respond without revealing whether any other identity exists in Neon.
      return Response.json(
        { status: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
  }

  const auth = getManagedAuth();
  if (!auth) {
    return Response.json(
      { error: "AUTH_NOT_CONFIGURED" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  const handlers = auth.handler();
  return handlers[method](request, context);
}

export function GET(request: NextRequest, context: AuthRouteContext) {
  return forward("GET", request, context);
}
export function POST(request: NextRequest, context: AuthRouteContext) {
  return forward("POST", request, context);
}
export function PUT(request: NextRequest, context: AuthRouteContext) {
  return forward("PUT", request, context);
}
export function PATCH(request: NextRequest, context: AuthRouteContext) {
  return forward("PATCH", request, context);
}
export function DELETE(request: NextRequest, context: AuthRouteContext) {
  return forward("DELETE", request, context);
}
