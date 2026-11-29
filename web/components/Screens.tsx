"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import PhoneFrame from "./PhoneFrame";
import TwoTone from "./TwoTone";

const B = process.env.NEXT_PUBLIC_BASE_PATH;
const SCREENS = ["home", "career", "mastery", "loadout", "party", "rewards"] as const;

/**
 * The screen index is the poster's type: six names set large, and choosing
 * one prints that screen on the plate.
 */
export default function Screens() {
  const { t } = useI18n();
  const [active, setActive] = useState<(typeof SCREENS)[number]>("home");

  return (
    <section className="np-section np-slabs" id="app">
      <span className="np-slab np-slab--right" aria-hidden />
      <div className="np-wrap">
        <div className="np-grid np-screens-head">
          <h2 className="np-display np-h2"><TwoTone text={t("appGallery.title")} /></h2>
          <p className="np-lead">{t("appGallery.lead")}</p>
        </div>

        <div className="np-grid np-screens-body">
          <div className="np-screens-col">
            <ul className="np-index" role="group" aria-label={t("appGallery.choose")}>
              {SCREENS.map((screen) => (
                <li key={screen}>
                  <button
                    type="button"
                    aria-pressed={active === screen}
                    aria-controls="app-gallery-preview"
                    onClick={() => setActive(screen)}
                  >
                    <span className="np-index-mark" aria-hidden />
                    {t(`appGallery.${screen}.name`)}
                  </button>
                </li>
              ))}
            </ul>
            <div className="np-screens-detail" aria-live="polite">
              <h3>{t(`appGallery.${active}.heading`)}</h3>
              <p className="np-lead">{t(`appGallery.${active}.detail`)}</p>
            </div>
          </div>

          <div className="np-screens-stage">
            <div id="app-gallery-preview">
              <PhoneFrame
                key={active}
                src={`${B}/img/app-${active}.webp`}
                alt={t(`appGallery.${active}.alt`)}
                width="540"
                height="1200"
                loading="lazy"
                decoding="async"
              />
            </div>
            <p className="np-fine">{t("appGallery.disclaimer")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
