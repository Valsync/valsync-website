export const ANALYTICS_PUBLIC_STATS_URL =
  "https://valsync.92-5-5-179.sslip.io/analytics/v1/public-stats";
export const TIER_PUBLIC_STATS_URL =
  "https://valsync.92-5-5-179.sslip.io/v1/public-stats";

export type AnalyticsPublicStats = {
  day: string;
  activeToday: number;
  activeYesterday: number;
  active30d: number;
  sessionsToday: number;
  sessionsYesterday: number;
  newInstallsToday: number;
  newInstallsYesterday: number;
  updatedAt: string | null;
};

export type TierPublicStats = {
  day: string;
  pcDownloadsToday: number;
  pcDownloadsYesterday: number;
  pcActiveToday: number;
  pcActiveYesterday: number;
  pcActive30d: number;
  updatedAt: string | null;
};

export type DailyPair = {
  today: number | null;
  yesterday: number | null;
};

export type DailyStats = {
  day: string;
  updatedAt: string;
  sessions: DailyPair;
  active: DailyPair;
  downloads: DailyPair;
  active30d: number | null;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function isValidDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function isCount(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    Number.isSafeInteger(value) &&
    value >= 0
  );
}

function isNullableCount(value: unknown): value is number | null {
  return value === null || isCount(value);
}

function parseTimestamp(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const ms = Date.parse(value);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toISOString();
}

export function parseAnalyticsStats(data: unknown): AnalyticsPublicStats | null {
  if (!isObject(data)) return null;
  if (!isValidDay(data.day)) return null;
  if (
    !isCount(data.activeToday) ||
    !isCount(data.activeYesterday) ||
    !isCount(data.active30d) ||
    !isCount(data.sessionsToday) ||
    !isCount(data.sessionsYesterday) ||
    !isCount(data.newInstallsToday) ||
    !isCount(data.newInstallsYesterday)
  ) {
    return null;
  }
  return {
    day: data.day,
    activeToday: data.activeToday,
    activeYesterday: data.activeYesterday,
    active30d: data.active30d,
    sessionsToday: data.sessionsToday,
    sessionsYesterday: data.sessionsYesterday,
    newInstallsToday: data.newInstallsToday,
    newInstallsYesterday: data.newInstallsYesterday,
    updatedAt: parseTimestamp(data.updatedAt),
  };
}

export function parseTierStats(data: unknown): TierPublicStats | null {
  if (!isObject(data)) return null;
  if (!isValidDay(data.day)) return null;
  if (
    !isCount(data.pcDownloadsToday) ||
    !isCount(data.pcDownloadsYesterday) ||
    !isCount(data.pcActiveToday) ||
    !isCount(data.pcActiveYesterday) ||
    !isCount(data.pcActive30d)
  ) {
    return null;
  }
  return {
    day: data.day,
    pcDownloadsToday: data.pcDownloadsToday,
    pcDownloadsYesterday: data.pcDownloadsYesterday,
    pcActiveToday: data.pcActiveToday,
    pcActiveYesterday: data.pcActiveYesterday,
    pcActive30d: data.pcActive30d,
    updatedAt: parseTimestamp(data.updatedAt),
  };
}

function pickUpdatedAt(
  a: string | null,
  b: string | null,
  nowMs: number,
): string {
  if (a && b) return Date.parse(a) >= Date.parse(b) ? a : b;
  return a ?? b ?? new Date(nowMs).toISOString();
}

/**
 * Combines the analytics (Android) and tier (PC) public stats.
 *
 * - If both sources are valid but report different UTC days, the tier source is
 *   treated as unavailable.
 * - Any combined metric is null when either of its sources is missing, so no
 *   partial sum is ever published as a combined total.
 * - Returns null when every metric is null.
 */
export function mergeDailyStats(
  analyticsRaw: unknown,
  tierRaw: unknown,
  nowMs: number = Date.now(),
): DailyStats | null {
  const analytics = parseAnalyticsStats(analyticsRaw);
  const parsedTier = parseTierStats(tierRaw);

  if (!analytics) {
    // Sessions are Android-only and every other metric combines Android + PC,
    // so without analytics every field is null.
    return null;
  }

  const tier = parsedTier && parsedTier.day === analytics.day ? parsedTier : null;

  const sessions: DailyPair = {
    today: analytics.sessionsToday,
    yesterday: analytics.sessionsYesterday,
  };
  const active: DailyPair = tier
    ? {
        today: analytics.activeToday + tier.pcActiveToday,
        yesterday: analytics.activeYesterday + tier.pcActiveYesterday,
      }
    : { today: null, yesterday: null };
  const downloads: DailyPair = tier
    ? {
        today: analytics.newInstallsToday + tier.pcDownloadsToday,
        yesterday: analytics.newInstallsYesterday + tier.pcDownloadsYesterday,
      }
    : { today: null, yesterday: null };
  const active30d = tier ? analytics.active30d + tier.pcActive30d : null;

  return {
    day: analytics.day,
    updatedAt: pickUpdatedAt(analytics.updatedAt, tier?.updatedAt ?? null, nowMs),
    sessions,
    active,
    downloads,
    active30d,
  };
}

/** Validates the merged API response on the client before rendering. */
export function parseDailyStats(data: unknown): DailyStats | null {
  if (!isObject(data)) return null;
  if (!isValidDay(data.day)) return null;
  const updatedAt = parseTimestamp(data.updatedAt);
  if (!updatedAt) return null;
  if (!isObject(data.sessions) || !isObject(data.active) || !isObject(data.downloads)) {
    return null;
  }
  const sessionsToday = data.sessions.today;
  const sessionsYesterday = data.sessions.yesterday;
  const activeToday = data.active.today;
  const activeYesterday = data.active.yesterday;
  const downloadsToday = data.downloads.today;
  const downloadsYesterday = data.downloads.yesterday;
  const active30d = data.active30d;

  if (
    !isNullableCount(sessionsToday) ||
    !isNullableCount(sessionsYesterday) ||
    !isNullableCount(activeToday) ||
    !isNullableCount(activeYesterday) ||
    !isNullableCount(downloadsToday) ||
    !isNullableCount(downloadsYesterday) ||
    !isNullableCount(active30d)
  ) {
    return null;
  }

  const hasAny =
    sessionsToday !== null ||
    sessionsYesterday !== null ||
    activeToday !== null ||
    activeYesterday !== null ||
    downloadsToday !== null ||
    downloadsYesterday !== null ||
    active30d !== null;
  if (!hasAny) return null;

  return {
    day: data.day,
    updatedAt,
    sessions: { today: sessionsToday, yesterday: sessionsYesterday },
    active: { today: activeToday, yesterday: activeYesterday },
    downloads: { today: downloadsToday, yesterday: downloadsYesterday },
    active30d,
  };
}
