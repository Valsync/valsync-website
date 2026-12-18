"use client";
import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { PC_RELEASE_FALLBACK, parsePcRelease, type PcRelease } from "@/lib/pc-release";
import TwoTone from "./TwoTone";
import { LinuxIcon, WindowsIcon } from "./OsIcons";

// The tier service on the Oracle VM counts the download and redirects to the newest
// published release (valsync-pc/scripts/publish.mjs), so a PC release needs no site deploy.
const TIER = "https://valsync.92-5-5-179.sslip.io";
const WINDOWS_URL = `${TIER}/dl/pc/windows`;
const LINUX_URL = `${TIER}/dl/pc/linux`;
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";
const LIVE_RELEASE_ENDPOINTS = [
  "/.netlify/functions/pc-latest",
  "https://www.valsync.website/.netlify/functions/pc-latest",
];

function formatReleaseDate(isoDate: string, locale: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  const parsed = match
    ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])))
    : new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  try {
    return new Intl.DateTimeFormat(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(parsed);
  } catch {
    return isoDate;
  }
}

/** ValSync PC downloads. The app itself checks for Premium+; this page says so up front. */
export default function PcDownload({ initialRelease = PC_RELEASE_FALLBACK }: { initialRelease?: PcRelease }) {
  const { t, lang } = useI18n();
  const [release, setRelease] = useState<PcRelease>(initialRelease);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const origin = window.location.origin;
      const urls = origin === "https://www.valsync.website"
        ? [LIVE_RELEASE_ENDPOINTS[0]]
        : LIVE_RELEASE_ENDPOINTS;

      for (const url of urls) {
        try {
          const res = await fetch(url, { cache: "no-store" });
          if (!res.ok) continue;
          const live = parsePcRelease(await res.json());
          if (live && !cancelled) {
            setRelease(live);
            return;
          }
        } catch {
          // Try next endpoint or keep build-time release info.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const versionText = release.version.startsWith("v") ? release.version : `v${release.version}`;
  const updatedText = formatReleaseDate(release.released, lang);

  const stack = { display: "flex", flexDirection: "column", gap: "1.25rem", maxWidth: "46rem" } as const;
  const metaBar = {
    display: "flex",
    flexWrap: "wrap",
    gap: "1rem 2rem",
    paddingBlock: "0.75rem",
    borderTop: "1px solid var(--np-rule)",
    borderBottom: "1px solid var(--np-rule)",
    fontFamily: "var(--font-mono)",
    fontVariantNumeric: "tabular-nums",
    fontSize: "0.875rem",
    lineHeight: 1.4,
  } as const;
  const metaItem = { display: "inline-flex", alignItems: "baseline", gap: "0.5rem" } as const;
  const metaLabel = {
    color: "var(--np-faint)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    fontSize: "0.75rem",
  } as const;
  const metaValue = { color: "var(--np-ink)", fontWeight: 600 } as const;

  return (
    <section className="np-section" id="pc">
      <div className="np-wrap" style={stack}>
        <h1 className="np-display np-h2"><TwoTone text={t("pc.title")} /></h1>
        <p className="np-lead">{t("pc.lead")}</p>
        <p className="np-lead"><strong>{t("pc.requires")}</strong></p>
        <div className="np-actions">
          <a className="np-btn" href={WINDOWS_URL}><WindowsIcon />{t("pc.windows")}</a>
          <a className="np-btn np-btn--ghost" href={LINUX_URL}><LinuxIcon />{t("pc.linux")}</a>
        </div>
        <dl style={{ ...metaBar, margin: 0 }}>
          <div style={metaItem}>
            <dt style={metaLabel}>{t("pc.version_label")}</dt>
            <dd style={{ ...metaValue, margin: 0 }}>{versionText}</dd>
          </div>
          <div style={metaItem}>
            <dt style={metaLabel}>{t("pc.updated_label")}</dt>
            <dd style={{ ...metaValue, margin: 0 }}>
              <time dateTime={release.released}>{updatedText}</time>
            </dd>
          </div>
        </dl>
        <p className="np-lead" style={{ opacity: 0.7 }}>{t("pc.version")}</p>
        <ol className="np-lead" style={{ paddingInlineStart: "1.25rem", display: "grid", gap: "0.5rem" }}>
          <li>{t("pc.step1")}</li>
          <li>{t("pc.step2")}</li>
          <li>{t("pc.step3")}</li>
        </ol>
        <div className="np-actions">
          <a className="np-btn np-btn--ghost" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
            {t("pc.get_premium_plus")}
          </a>
        </div>
      </div>
    </section>
  );
}
