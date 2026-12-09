import { maxImportLength, type ImportResult } from "../../../lib/action-import";
import { extractAction } from "./openai";

// A JSON string can use up to six bytes per UTF-16 code unit when escaped.
const maxRequestBytes = maxImportLength * 6 + 64;
const providerTimeoutMs = 15000;

function respond(body: ImportResult, status: number) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function readSource(request: Request): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return null;

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let raw = "";
  let bytes = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxRequestBytes) return null;
      raw += decoder.decode(value, { stream: true });
    }
    const body: unknown = JSON.parse(raw + decoder.decode());
    if (typeof body !== "object" || body === null || !("source" in body)) return null;
    if (typeof body.source !== "string" || body.source.length > maxImportLength) return null;
    return body.source.trim();
  } catch {
    return null;
  } finally {
    // Stop reading oversize or malformed requests without waiting for the sender.
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export async function handleImport(request: Request, apiKey?: string, fetcher: typeof fetch = fetch) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return respond({ error: "Send the source text as JSON." }, 415);
  }

  const source = await readSource(request);
  if (!source) {
    return respond({ error: `Enter source text up to ${maxImportLength.toLocaleString("en-US")} characters.` }, 400);
  }
  if (!apiKey) {
    return respond({ error: "Import is unavailable until an OpenAI API key is configured on the server." }, 503);
  }

  const timeout = AbortSignal.timeout(providerTimeoutMs);
  const signal = AbortSignal.any([request.signal, timeout]);
  try {
    const draft = await extractAction(source, apiKey, signal, fetcher);
    return respond({ draft }, 200);
  } catch {
    if (timeout.aborted) {
      return respond({ error: "Import timed out. Try again or enter the action manually." }, 504);
    }
    return respond({ error: "Couldn’t extract an action. Try again or enter it manually." }, 502);
  }
}
