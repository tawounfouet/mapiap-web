export function isSameOriginMutation(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const source = new URL(origin);
    const destination = new URL(request.url);
    return source.protocol === "https:" || source.protocol === "http:"
      ? source.origin === destination.origin
      : false;
  } catch {
    return false;
  }
}
