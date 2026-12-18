export type PcRelease = {
  version: string;
  released: string;
};

export const PC_LATEST_URL = "https://valsync.92-5-5-179.sslip.io/downloads/pc/latest.json";

export const PC_RELEASE_FALLBACK: PcRelease = {
  version: "1.9.1",
  released: "2026-12-12",
};

export function parsePcRelease(data: unknown): PcRelease | null {
  if (!data || typeof data !== "object") return null;
  const record = data as Record<string, unknown>;
  const version = typeof record.version === "string" ? record.version.trim() : "";
  const released = typeof record.released === "string" ? record.released.trim() : "";
  if (!version || !released) return null;
  return { version, released };
}

export async function fetchPcReleaseServer(): Promise<PcRelease> {
  try {
    const res = await fetch(PC_LATEST_URL, {
      cache: "force-cache",
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return PC_RELEASE_FALLBACK;
    const parsed = parsePcRelease(await res.json());
    return parsed ?? PC_RELEASE_FALLBACK;
  } catch {
    return PC_RELEASE_FALLBACK;
  }
}
