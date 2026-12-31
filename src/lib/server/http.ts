export function privateJson(body: object, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function fromSameOrigin(request: Request) {
  const destination = new URL(request.url);
  const host = request.headers.get("host") ?? destination.host;
  const forwarded = request.headers.get("x-forwarded-proto");
  const protocol = forwarded === "http" || forwarded === "https" ? `${forwarded}:` : destination.protocol;
  return request.headers.get("origin") === `${protocol}//${host}`;
}

export async function limitedJson(request: Request, maxBytes: number): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json")) return null;
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  let total = 0;
  let body = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) { void reader.cancel(); return null; }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}
