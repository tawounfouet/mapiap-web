import { cleanupAbandonedUploads } from "@/features/media/server/media-service";
import { isSameOriginMutation } from "@/features/media/model/media-origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!isSameOriginMutation(request)) {
    return Response.json(
      { error: "CROSS_ORIGIN_REQUEST" },
      { status: 403, headers },
    );
  }
  const result = await cleanupAbandonedUploads();
  if (!result.ok) {
    return Response.json(
      { error: result.code },
      { status: result.status, headers },
    );
  }
  return Response.json(
    { examined: result.examined, cleaned: result.cleaned },
    { headers },
  );
}
