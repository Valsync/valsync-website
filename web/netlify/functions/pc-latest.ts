import { json, netlify, type HandlerEvent, type HandlerResponse } from "./_riot";
import { PC_LATEST_URL, parsePcRelease } from "../../lib/pc-release";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

export async function handler(event: HandlerEvent): Promise<HandlerResponse> {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }
  if (event.httpMethod && event.httpMethod !== "GET") {
    return json(405, { error: "method_not_allowed" }, { ...CORS_HEADERS, Allow: "GET, OPTIONS" });
  }

  try {
    const upstream = await fetch(PC_LATEST_URL, { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) {
      return json(502, { error: "upstream_unavailable" }, CORS_HEADERS);
    }
    const parsed = parsePcRelease(await upstream.json());
    if (!parsed) {
      return json(502, { error: "invalid_release_manifest" }, CORS_HEADERS);
    }
    return json(200, parsed, {
      ...CORS_HEADERS,
      "Cache-Control": "public, max-age=300",
    });
  } catch {
    return json(502, { error: "upstream_unavailable" }, CORS_HEADERS);
  }
}

export default netlify(handler);
