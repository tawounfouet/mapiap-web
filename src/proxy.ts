import { NextResponse, type NextRequest } from "next/server";

import { adminSignInPath } from "@/features/admin/model/return-path";
import { getManagedAuth } from "@/lib/auth/server";

export async function proxy(request: NextRequest) {
  const auth = getManagedAuth();
  if (!auth) return NextResponse.next();

  const { pathname, searchParams } = request.nextUrl;
  const callback = pathname === "/admin/retour";
  const signIn = adminSignInPath(
    callback ? searchParams.get("next") : pathname,
  );
  const response = await auth.middleware({
    loginUrl: signIn,
    publicRoutes: ["/admin/retour"],
  })(request);

  // The SDK handles Neon’s one-time verifier and sends the session cookies.
  // Keep the callback and its query out of referrers and caches.
  if (callback) {
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("Cache-Control", "no-store");
  }

  return response;
}

export const config = {
  matcher: ["/admin/messages/:id", "/admin/retour"],
};
