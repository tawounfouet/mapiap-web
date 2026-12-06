import { privateMediaDownload } from "@/features/media/server/media-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const result = await privateMediaDownload((await params).id, true);
  const headers = { "Cache-Control": "private, no-store" };
  if (!result.ok) {
    return Response.json(
      { error: result.code },
      { status: result.status, headers },
    );
  }
  return new Response(null, {
    status: 303,
    headers: {
      Location: result.url,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
