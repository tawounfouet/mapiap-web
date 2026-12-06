import { finalizeMediaUpload } from "@/features/media/server/media-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = await finalizeMediaUpload(id);
  const headers = { "Cache-Control": "private, no-store" };
  if (!result.ok) {
    return Response.json({ error: result.code }, { status: result.status, headers });
  }
  return Response.json({ id: result.id, state: result.state }, { headers });
}
