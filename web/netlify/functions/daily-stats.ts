import { json, netlify, type HandlerEvent, type HandlerResponse } from "./_riot";
import {
  ANALYTICS_PUBLIC_STATS_URL,
  TIER_PUBLIC_STATS_URL,
  mergeDailyStats,
} from "../../lib/daily-stats";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const UPSTREAM_TIMEOUT_MS = 8000;

async function fetchJson(url: string): Promise<unknown> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function handler(event: HandlerEvent): Promise<HandlerResponse> {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }
  if (event.httpMethod && event.httpMethod !== "GET") {
    return json(
      405,
      { error: "method_not_allowed" },
      { ...CORS_HEADERS, Allow: "GET, OPTIONS" },
    );
  }

  const [analyticsRaw, tierRaw] = await Promise.all([
    fetchJson(ANALYTICS_PUBLIC_STATS_URL),
    fetchJson(TIER_PUBLIC_STATS_URL),
  ]);

  const merged = mergeDailyStats(analyticsRaw, tierRaw);
  if (!merged) {
    return json(502, { error: "upstream_unavailable" }, CORS_HEADERS);
  }

  return json(200, merged, {
    ...CORS_HEADERS,
    "Cache-Control": "public, max-age=300",
  });
}

export default netlify(handler);
