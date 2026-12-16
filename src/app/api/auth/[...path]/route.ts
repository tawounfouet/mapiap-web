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
