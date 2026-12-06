import { isSameOriginMutation } from "@/features/media/model/media-origin";
import { reserveMediaUpload } from "@/features/media/server/media-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "private, no-store" };
  if (!isSameOriginMutation(request))
    return Response.json(
      { error: "CROSS_ORIGIN_REQUEST" },
      { status: 403, headers },
    );
  if (Number(request.headers.get("content-length")) > 16_384) {
    return Response.json(
      { error: "UPLOAD_METADATA_TOO_LARGE" },
      { status: 413, headers },
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw, "utf8") > 16_384) {
      return Response.json(
        { error: "UPLOAD_METADATA_TOO_LARGE" },
        { status: 413, headers },
      );
    }
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "INVALID_JSON" }, { status: 400, headers });
  }
  const result = await reserveMediaUpload(body);
  if (!result.ok) {
    return Response.json(
      { error: result.code },
      { status: result.status, headers },
    );
  }
  return Response.json(result, { status: 201, headers });
}
