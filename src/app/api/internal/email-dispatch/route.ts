import { createHash, timingSafeEqual } from "node:crypto";

import { dispatchContactNotifications } from "@/features/email/server/dispatcher";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isAuthorized(request: Request) {
  const allowedSecrets = [
    process.env.EMAIL_DISPATCHER_SECRET,
    process.env.CRON_SECRET,
  ].filter((secret): secret is string => !!secret && secret.length >= 32);
  if (allowedSecrets.length === 0) return false;
  const token =
    request.headers.get("authorization")?.replace(/^Bearer /i, "") ?? "";
  const supplied = createHash("sha256").update(token).digest();
  return allowedSecrets.some((secret) => {
    const expected = createHash("sha256").update(secret).digest();
    return timingSafeEqual(expected, supplied);
  });
}

async function run(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  if (
    ![process.env.EMAIL_DISPATCHER_SECRET, process.env.CRON_SECRET].some(
      (secret) => !!secret && secret.length >= 32,
    )
  ) {
    return Response.json(
      { error: "DISPATCH_NOT_CONFIGURED" },
      { status: 503, headers },
    );
  }
  if (!isAuthorized(request)) {
    return Response.json({ error: "UNAUTHORIZED" }, { status: 401, headers });
  }
  try {
    const stats = await dispatchContactNotifications();
    if (!stats) {
      return Response.json(
        { error: "DISPATCH_NOT_ENABLED" },
        { status: 503, headers },
      );
    }
    return Response.json(stats, { headers });
  } catch {
    return Response.json(
      { error: "DISPATCH_UNAVAILABLE" },
      { status: 503, headers },
    );
  }
}

// GET supports authenticated schedulers, POST supports controlled manual runs.
export const GET = run;
export const POST = run;
