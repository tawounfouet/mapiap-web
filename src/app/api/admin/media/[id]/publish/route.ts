import { isSameOriginMutation } from "@/features/media/model/media-origin";
import { publishMedia } from "@/features/media/server/media-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginMutation(request))
    return Response.json(
      { error: "CROSS_ORIGIN_REQUEST" },
      { status: 403, headers: { "Cache-Control": "private, no-store" } },
    );
  const result = await publishMedia((await params).id);
  const headers = { "Cache-Control": "private, no-store" };
  if (!result.ok) {
    return Response.json(
      { error: result.code },
      { status: result.status, headers },
    );
  }
  return Response.json(
    { id: result.id, state: result.state, url: result.url },
    { headers },
  );
}
