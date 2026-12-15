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
  const auth = getManagedAuth();
  if (!auth) {
    return Response.json(
      { error: "AUTH_NOT_CONFIGURED" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  const handlers = auth.handler();
  const response = await handlers[method](request, context);
  const { path } = await context.params;
  if (method !== "POST" || path.join("/") !== "sign-in/magic-link") {
    return response;
  }

  const headers = new Headers(response.headers);
  headers.delete("set-cookie");
  for (const cookie of response.headers.getSetCookie()) {
    // The short-lived challenge must accompany the top-level return from
    // the email provider. Session cookies keep the SDK's Strict policy.
    const challenge =
      /^__Secure-neon-auth\.(session_challenge|session_challange)=/.test(
        cookie,
      );
    headers.append(
      "set-cookie",
      challenge
        ? cookie.replace(/;\s*SameSite=Strict\b/i, "; SameSite=Lax")
        : cookie,
    );
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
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
