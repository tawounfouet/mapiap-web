import { listMedia } from "@/features/media/server/media-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const response = await listMedia();
  const headers = { "Cache-Control": "private, no-store" };
  if (!response.ok) {
    return Response.json(
      { error: response.code },
      { status: response.status, headers },
    );
  }
  return Response.json({ items: response.items }, { headers });
}
