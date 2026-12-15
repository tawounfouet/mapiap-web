import { NextResponse, type NextRequest } from "next/server";

import { adminSignInPath } from "@/features/admin/model/return-path";
import { getManagedAuth } from "@/lib/auth/server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/retour") {
    const response = NextResponse.next();
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  const auth = getManagedAuth();
  if (!auth) return NextResponse.next();

  return auth.middleware({ loginUrl: adminSignInPath(pathname) })(request);
}

export const config = {
  matcher: ["/admin/messages/:id", "/admin/retour"],
};
