import "server-only";

import { createNeonAuth } from "@neon/auth/next/server";

/**
 * Defer creation until a request. CI/build and the public site must remain
 * available before private credentials are configured. Never use fallbacks.
 */
export function getManagedAuth() {
  const baseUrl = process.env.NEON_AUTH_BASE_URL?.trim();
  const secret = process.env.NEON_AUTH_COOKIE_SECRET;

  if (!baseUrl || !secret || secret.length < 32) {
    return null;
  }

  try {
    const url = new URL(baseUrl);
    if (url.protocol !== "https:" || url.username || url.password) {
      return null;
    }
  } catch {
    return null;
  }

  return createNeonAuth({
    baseUrl,
    cookies: { secret, sameSite: "strict" },
    logLevel: "error",
  });
}
