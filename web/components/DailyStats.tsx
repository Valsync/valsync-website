"use client";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useI18n } from "@/lib/i18n";
import { parseDailyStats, type DailyStats as DailyStatsData } from "@/lib/daily-stats";

const DAILY_STATS_ENDPOINTS = [
  "/.netlify/functions/daily-stats",
  "https://www.valsync.website/.netlify/functions/daily-stats",
];
const REFRESH_MS = 5 * 60 * 1000;
const EN_DASH = "\u2013";

function renderWithToken(
  template: string,
  token: string,
  node: ReactNode,
): ReactNode {
  const index = template.indexOf(token);
  if (index === -1) return template;
  return (
    <>
      {template.slice(0, index)}
      {node}
      {template.slice(index + token.length)}
    </>
  );
}

/**
 * Live daily usage figures pulled from the analytics and tier databases.
 * Never fabricates fallback counts: loading and missing sources show an en dash,
 * and a total fetch failure hides the section completely.
 */
export default function DailyStats() {
  const { t, lang } = useI18n();
  const [stats, setStats] = useState<DailyStatsData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let activeController: AbortController | null = null;
    let lastAttemptAt = 0;

    const urls = window.location.origin === "https://www.valsync.website"
      ? [DAILY_STATS_ENDPOINTS[0]]
      : DAILY_STATS_ENDPOINTS;

    const load = async () => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      lastAttemptAt = Date.now();

      for (const url of urls) {
        if (cancelled || controller.signal.aborted) return;
        try {
          const res = await fetch(url, {
            cache: "no-store",
            signal: controller.signal,
          });
          if (!res.ok) continue;
          const live = parseDailyStats(await res.json());
          if (live) {
            if (!cancelled && !controller.signal.aborted) {
              setStats(live);
              setFailed(false);
            }
            return;
          }
        } catch {
          if (controller.signal.aborted) return;
          // Try next endpoint if available.
        }
      }

      if (!cancelled && !controller.signal.aborted) {
        setFailed(true);
      }
    };

    void load();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void load();
      }
    }, REFRESH_MS);

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && Date.now() - lastAttemptAt >= REFRESH_MS) {
        void load();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      activeController?.abort();
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const formatter = useMemo(() => {
    try {
      return new Intl.NumberFormat(lang);
    } catch {
      return new Intl.NumberFormat("en");
    }
  }, [lang]);

  if (failed && !stats) {
    return null;
  }

  const formatCount = (value: number | null | undefined): string =>
    typeof value === "number" ? formatter.format(value) : EN_DASH;

  const dayNode = stats?.day
    ? <time dateTime={stats.day} className="np-daily-num">{stats.day}</time>
    : <span className="np-daily-num">{EN_DASH}</span>;

  const renderYesterday = (value: number | null | undefined) =>
    renderWithToken(
      t("daily.yesterday"),
      "{n}",
      <bdi className="np-daily-num">{formatCount(value)}</bdi>,
    );

  return (
    <section
      className="np-section np-daily"
      id="daily-stats"
      aria-labelledby="daily-stats-heading"
      aria-busy={!stats || undefined}
    >
      <div className="np-wrap">
        <div className="np-grid np-daily-head">
          <h2 id="daily-stats-heading" className="np-display np-h2">
            <span className="np-tt-a">{t("daily.title_a")}</span>{" "}
            <span className="np-tt-b">{t("daily.title_b")}</span>
          </h2>
          <p className="np-daily-date">
            {renderWithToken(t("daily.utc_day"), "{day}", dayNode)}
          </p>
        </div>

        <dl className="np-daily-grid">
          <div className="np-daily-cell">
            <dt className="np-label">{t("daily.active_today")}</dt>
            <dd className="np-daily-value">{formatCount(stats?.active.today)}</dd>
            <dd className="np-daily-sub">{renderYesterday(stats?.active.yesterday)}</dd>
          </div>

          <div className="np-daily-cell">
            <dt className="np-label">{t("daily.sessions_today")}</dt>
            <dd className="np-daily-value">{formatCount(stats?.sessions.today)}</dd>
            <dd className="np-daily-sub">{renderYesterday(stats?.sessions.yesterday)}</dd>
          </div>

          <div className="np-daily-cell">
            <dt className="np-label">{t("daily.downloads_today")}</dt>
            <dd className="np-daily-value">{formatCount(stats?.downloads.today)}</dd>
            <dd className="np-daily-sub">{renderYesterday(stats?.downloads.yesterday)}</dd>
          </div>

          <div className="np-daily-cell">
            <dt className="np-label">{t("daily.players_30d")}</dt>
            <dd className="np-daily-value">{formatCount(stats?.active30d)}</dd>
          </div>
        </dl>

        <p className="np-fine np-daily-note">{t("daily.note")}</p>
      </div>
    </section>
  );
}
