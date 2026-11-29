"use client";
import { ArrowRight } from "lucide-react";
import { WEB_APP_URL } from "@/lib/companion";
import { useI18n } from "@/lib/i18n";
import StoreIcon from "./hud/StoreIcon";
import PhoneFrame from "./PhoneFrame";

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";
const B = process.env.NEXT_PUBLIC_BASE_PATH;

/**
 * The first poster. The title is set at poster scale and overprints the Home
 * screen plate; the entrance lives in poster.css and waits for the loader.
 */
export default function Hero() {
  const { t } = useI18n();

  return (
    <section className="np-hero" id="top">
      <div className="np-wrap">
        <div className="np-grid np-hero-stage">
          <h1 className="np-display np-hero-title">
            <span><span>Your</span></span>
            <span><span>Valorant,</span></span>
            <span><span>decoded.</span></span>
          </h1>

          <PhoneFrame
            className="np-hero-phone"
            src={`${B}/img/app-home.webp`}
            alt={t("appGallery.home.alt")}
            width="540"
            height="1200"
            fetchPriority="high"
          />

          <div className="np-hero-copy">
            <p className="np-lead">
              <strong>The Android companion for VALORANT.</strong> Your rank, form and
              progress, your matches, your agent pool and your party, in one app you
              sign in to with Riot.
            </p>
            <div className="np-actions">
              <a className="np-btn" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
                <StoreIcon store="play" size={18} />
                {t("fcta.download")}
              </a>
              <a className="np-link" href={WEB_APP_URL}>
                {t("companion.open")}
                <ArrowRight size={18} strokeWidth={2} aria-hidden />
              </a>
            </div>
          </div>
        </div>

        <dl className="np-strip">
          <div>
            <dt className="np-label">{t("hud.noise")}</dt>
            <dd>{t("hud.noise_val")}</dd>
          </div>
          <div>
            <dt className="np-label">Price</dt>
            <dd>{t("pricing.free_price")}</dd>
          </div>
          <div>
            <dt className="np-label">Sign-in</dt>
            <dd>Riot account</dd>
          </div>
          <div>
            <dt className="np-label">{t("companion.web")}</dt>
            <dd>In your browser</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
