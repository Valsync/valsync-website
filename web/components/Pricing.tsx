"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";

const FEATURES = [
  "pricing.free_feature_1",
  "pricing.free_feature_2",
  "pricing.free_feature_3",
  "pricing.free_feature_4",
  "pricing.free_feature_5",
];

/**
 * One plan, priced at nothing. The Pro and Enterprise tiers in lang/*.json are
 * drafted but unshipped, so only the free tier is on the page.
 */
export default function Pricing() {
  const { t } = useI18n();
  const word = t("pricing.free_price");
  const wordRef = useRef<HTMLSpanElement>(null);

  // The poster word is a single unbreakable word at display size. "Free" fits
  // its 6-column track; longer translations (KOSTENLOS, ÜCRETSIZ, ...) spill
  // across the copy on the right, so scale it down to the track width. Measure
  // after render and again when the font or viewport changes.
  useIsoLayoutEffect(() => {
    const span = wordRef.current;
    const track = span?.parentElement;
    if (!span || !track) return;

    const fit = () => {
      span.style.fontSize = "";
      const available = track.clientWidth;
      const natural = span.getBoundingClientRect().width;
      if (available <= 0 || natural <= 0 || natural <= available) return;
      const current = parseFloat(getComputedStyle(span).fontSize);
      span.style.fontSize = `${(current * (available / natural)).toFixed(2)}px`;
    };

    fit();

    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    document.fonts?.addEventListener("loadingdone", fit);
    document.fonts?.ready.then(fit);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.fonts?.removeEventListener("loadingdone", fit);
    };
  }, [word]);

  return (
    <section className="np-section np-price" id="pricing">
      <span className="np-slab-layer" aria-hidden><span className="np-slab np-slab--left" /></span>
      <div className="np-wrap np-grid">
        <p className="np-display np-price-word" aria-hidden>
          <span ref={wordRef}>{word}</span>
        </p>

        <div className="np-price-body">
          <h2 className="np-display"><span className="np-tt-a">{t("pricing.free_price")}</span> <span className="np-tt-b">{t("pricing.heading_tail")}</span></h2>
          <p className="np-lead">{t("pricing.free_lead")}</p>
          <ul className="np-features">
            {FEATURES.map((f) => (
              <li key={f}>
                <Check size={18} strokeWidth={2.25} aria-hidden />
                {t(f)}
              </li>
            ))}
          </ul>
          <dl className="np-strip">
            <div>
              <dt className="np-label">{t("pricing.platform_label")}</dt>
              <dd>{t("pricing.platform_value")}</dd>
            </div>
            <div>
              <dt className="np-label">{t("pricing.card_label")}</dt>
              <dd>{t("pricing.card_value")}</dd>
            </div>
            <div>
              <dt className="np-label">{t("pricing.premium_label")}</dt>
              <dd>{t("pricing.premium_value")}</dd>
            </div>
          </dl>
          <div className="np-actions">
            <a className="np-btn" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
              <PlayDownloadIcon size={18} />
              {t("pricing.starter.cta")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
