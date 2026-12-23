import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { load } from "./register.mjs";

const lib = load("../lib/daily-stats.ts");
const fn = load("../netlify/functions/daily-stats.ts");

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

const reply = (value, status = 200) =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const ANALYTICS_OK = {
  day: "2026-12-24",
  activeToday: 120,
  activeYesterday: 310,
  active30d: 2400,
  sessionsToday: 450,
  sessionsYesterday: 980,
  newInstallsToday: 35,
  newInstallsYesterday: 62,
  updatedAt: "2026-12-24T10:00:00.000Z",
};

const TIER_OK = {
  day: "2026-12-24",
  pcDownloadsToday: 14,
  pcDownloadsYesterday: 29,
  pcActiveToday: 48,
  pcActiveYesterday: 91,
  pcActive30d: 512,
  updatedAt: "2026-12-24T10:02:00.000Z",
};

test("merges both sources when days match and sets 5m public cache", async () => {
  globalThis.fetch = async (url) => {
    if (String(url) === lib.ANALYTICS_PUBLIC_STATS_URL) return reply(ANALYTICS_OK);
    if (String(url) === lib.TIER_PUBLIC_STATS_URL) return reply(TIER_OK);
    throw new Error(`unexpected url ${url}`);
  };

  const res = await fn.handler({ httpMethod: "GET", headers: {} });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["Cache-Control"], "public, max-age=300");
  assert.equal(res.headers["Access-Control-Allow-Origin"], "*");

  const data = JSON.parse(res.body);
  assert.deepEqual(data, {
    day: "2026-12-24",
    updatedAt: "2026-12-24T10:02:00.000Z",
    sessions: { today: 450, yesterday: 980 },
    active: { today: 168, yesterday: 401 },
    downloads: { today: 49, yesterday: 91 },
    active30d: 2912,
  });
  assert.deepEqual(lib.parseDailyStats(data), data);
});

test("when tier is down, keeps Android sessions and nulls all combined counts", async () => {
  globalThis.fetch = async (url) => {
    if (String(url) === lib.ANALYTICS_PUBLIC_STATS_URL) return reply(ANALYTICS_OK);
    return reply({ error: "unavailable" }, 503);
  };

  const res = await fn.handler({ httpMethod: "GET", headers: {} });
  assert.equal(res.statusCode, 200);
  assert.equal(res.headers["Cache-Control"], "public, max-age=300");
  assert.deepEqual(JSON.parse(res.body), {
    day: "2026-12-24",
    updatedAt: "2026-12-24T10:00:00.000Z",
    sessions: { today: 450, yesterday: 980 },
    active: { today: null, yesterday: null },
    downloads: { today: null, yesterday: null },
    active30d: null,
  });
});

test("when analytics is down (even if tier is up), returns 502 because every output field would be null", async () => {
  globalThis.fetch = async (url) => {
    if (String(url) === lib.TIER_PUBLIC_STATS_URL) return reply(TIER_OK);
    throw new Error("connection refused");
  };

  const res = await fn.handler({ httpMethod: "GET", headers: {} });
  assert.equal(res.statusCode, 502);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.deepEqual(JSON.parse(res.body), { error: "upstream_unavailable" });
});

test("day mismatch treats tier as unavailable instead of summing different UTC days", async () => {
  globalThis.fetch = async (url) => {
    if (String(url) === lib.ANALYTICS_PUBLIC_STATS_URL) return reply(ANALYTICS_OK);
    return reply({ ...TIER_OK, day: "2026-12-23" });
  };

  const res = await fn.handler({ httpMethod: "GET", headers: {} });
  assert.equal(res.statusCode, 200);
  const data = JSON.parse(res.body);
  assert.equal(data.day, "2026-12-24");
  assert.deepEqual(data.sessions, { today: 450, yesterday: 980 });
  assert.deepEqual(data.active, { today: null, yesterday: null });
  assert.deepEqual(data.downloads, { today: null, yesterday: null });
  assert.equal(data.active30d, null);
});

test("rejects invalid counts, non-integers, negatives, strings and impossible dates", () => {
  assert.equal(lib.parseAnalyticsStats({ ...ANALYTICS_OK, activeToday: -1 }), null);
  assert.equal(lib.parseAnalyticsStats({ ...ANALYTICS_OK, sessionsToday: 1.5 }), null);
  assert.equal(lib.parseAnalyticsStats({ ...ANALYTICS_OK, active30d: "2400" }), null);
  assert.equal(lib.parseAnalyticsStats({ ...ANALYTICS_OK, newInstallsToday: Number.NaN }), null);
  assert.equal(lib.parseAnalyticsStats({ ...ANALYTICS_OK, day: "2026-02-30" }), null);
  assert.equal(lib.parseAnalyticsStats({ ...ANALYTICS_OK, day: "24-12-2026" }), null);

  assert.equal(lib.parseTierStats({ ...TIER_OK, pcDownloadsToday: -2 }), null);
  assert.equal(lib.parseTierStats({ ...TIER_OK, pcActive30d: Infinity }), null);
  assert.equal(lib.parseTierStats({ ...TIER_OK, pcActiveToday: null }), null);

  // Invalid tier payload leaves analytics sessions intact while nulling combined metrics.
  const partial = lib.mergeDailyStats(ANALYTICS_OK, { ...TIER_OK, pcDownloadsToday: "14" });
  assert.deepEqual(partial.sessions, { today: 450, yesterday: 980 });
  assert.deepEqual(partial.downloads, { today: null, yesterday: null });

  // Client parser rejects all-null payloads or bad values.
  assert.equal(
    lib.parseDailyStats({
      day: "2026-12-24",
      updatedAt: "2026-12-24T10:00:00.000Z",
      sessions: { today: null, yesterday: null },
      active: { today: null, yesterday: null },
      downloads: { today: null, yesterday: null },
      active30d: null,
    }),
    null,
  );
  assert.equal(
    lib.parseDailyStats({
      day: "2026-12-24",
      updatedAt: "2026-12-24T10:00:00.000Z",
      sessions: { today: -1, yesterday: 0 },
      active: { today: null, yesterday: null },
      downloads: { today: null, yesterday: null },
      active30d: null,
    }),
    null,
  );
});

test("when both sources are down, returns 502 no-store and handles OPTIONS / 405", async () => {
  globalThis.fetch = async () => reply({}, 500);

  const down = await fn.handler({ httpMethod: "GET", headers: {} });
  assert.equal(down.statusCode, 502);
  assert.equal(down.headers["Cache-Control"], "no-store");
  assert.deepEqual(JSON.parse(down.body), { error: "upstream_unavailable" });

  const opt = await fn.handler({ httpMethod: "OPTIONS", headers: {} });
  assert.equal(opt.statusCode, 204);

  const post = await fn.handler({ httpMethod: "POST", headers: {} });
  assert.equal(post.statusCode, 405);
  assert.equal(post.headers["Cache-Control"], "no-store");
});
