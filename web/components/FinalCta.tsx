"use client";
import { useI18n } from "@/lib/i18n";
import SoonBadges from "./hud/SoonBadge";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";
import TwoTone from "./TwoTone";

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";

/** The close: the page's one red field. */
export default function FinalCta() {
  const { t } = useI18n();

  return (
    <section className="np-close" id="final">
      <div className="np-wrap np-grid">
        <h2 className="np-display"><TwoTone text={t("appGallery.ctaTitle")} /></h2>

        <div className="np-close-foot">
          <p className="np-lead">{t("appGallery.ctaLead")}</p>
          <div className="np-actions">
            <a className="np-btn" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
              <PlayDownloadIcon size={18} />
              {t("fcta.download")}
            </a>
            <a
              className="np-btn np-btn--ghost"
              href="https://liberapay.com/AbdullahElTiby/donate"
              target="_blank"
              rel="noreferrer noopener"
            >
              Support development
            </a>
          </div>
          <div className="np-soon">
            <SoonBadges />
          </div>
        </div>
      </div>
    </section>
  );
}
