"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import Mark from "./hud/Mark";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";

const B = process.env.NEXT_PUBLIC_BASE_PATH;
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";

// The Google Play listing art, in listing order. Alt text carries each
// card's own headline and subline.
const SHOTS = [
  ["01-store", "storeGallery.alt_01"],
  ["02-rank", "storeGallery.alt_02"],
  ["03-social", "storeGallery.alt_03"],
  ["04-matches", "storeGallery.alt_04"],
  ["05-wiki", "storeGallery.alt_05"],
  ["06-party", "storeGallery.alt_06"],
  ["07-vct", "storeGallery.alt_07"],
  ["08-loadout", "storeGallery.alt_08"],
] as const;

export default function StoreGallery() {
  const { t } = useI18n();
  const track = useRef<HTMLUListElement>(null);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const w = card ? card.getBoundingClientRect().width : 300;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: dir * w * rtl, behavior: "smooth" });
  };

  return (
    <section
      className="np-section np-topo np-slabs np-store"
      id="store"
      style={{ backgroundImage: `url(${B}/img/bg-topo.svg)` }}
    >
      <div className="np-wrap">
        <header className="np-store-head">
          <Mark />
          <h2 className="np-display np-h2">
            <span className="np-tt-a">{t("storeGallery.title_a")}</span>{" "}
            <span className="np-tt-b">{t("storeGallery.title_b")}</span>
          </h2>
          <p className="np-sub">{t("storeGallery.sub")}</p>
          <p className="np-label">{t("storeGallery.label")}</p>
        </header>

        <div className="np-store-rail">
          <ul className="np-store-track" ref={track} aria-label={t("storeGallery.aria_list")}>
            {SHOTS.map(([file, altKey]) => (
              <li key={file}>
                <img src={`${B}/img/store/${file}.webp`} alt={t(altKey)} width="720" height="1280" loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
          <div className="np-store-controls">
            <button type="button" onClick={() => step(-1)} aria-label={t("storeGallery.prev")}>
              <ChevronLeft size={20} strokeWidth={2.25} aria-hidden />
            </button>
            <button type="button" onClick={() => step(1)} aria-label={t("storeGallery.next")}>
              <ChevronRight size={20} strokeWidth={2.25} aria-hidden />
            </button>
            <a className="np-btn" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
              <PlayDownloadIcon size={18} />
              {t("storeGallery.cta")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
