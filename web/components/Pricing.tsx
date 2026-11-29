"use client";
import { Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";

const FEATURES = [
  "Match history and personal stats",
  "Party and social tools",
  "Loadout and public game reference",
  "Premier information",
  "Support and app updates",
];

/**
 * One plan, priced at nothing. The Pro and Enterprise tiers in lang/*.json are
 * drafted but unshipped, so only the free tier is on the page.
 */
export default function Pricing() {
  const { t } = useI18n();

  return (
    <section className="np-section np-price" id="pricing">
      <span className="np-slab-layer" aria-hidden><span className="np-slab np-slab--left" /></span>
      <div className="np-wrap np-grid">
        <p className="np-display np-price-word" aria-hidden>
          {t("pricing.free_price")}
        </p>

        <div className="np-price-body">
          <h2 className="np-display"><span className="np-tt-a">{t("pricing.free_price")}</span> <span className="np-tt-b">on Android.</span></h2>
          <p className="np-lead">
            The Android app has a free tier with ads and an optional Premium subscription.
          </p>
          <ul className="np-features">
            {FEATURES.map((f) => (
              <li key={f}>
                <Check size={18} strokeWidth={2.25} aria-hidden />
                {f}
              </li>
            ))}
          </ul>
          <dl className="np-strip">
            <div>
              <dt className="np-label">Platform</dt>
              <dd>Android</dd>
            </div>
            <div>
              <dt className="np-label">Card required</dt>
              <dd>No</dd>
            </div>
            <div>
              <dt className="np-label">Premium</dt>
              <dd>Optional</dd>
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
