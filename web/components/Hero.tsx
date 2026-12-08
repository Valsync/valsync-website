"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { WEB_APP_URL } from "@/lib/companion";
import { useI18n } from "@/lib/i18n";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";
import InteractivePhone from "./phone/InteractivePhone";

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";
const B = process.env.NEXT_PUBLIC_BASE_PATH;

/**
 * The first poster. The title is set at poster scale and overprints the Home
 * screen plate; the entrance lives in poster.css and waits for the loader.
 */
export default function Hero() {
  const { t } = useI18n();
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  // The trailer runs only when the visitor hasn't asked for less motion or
  // less data; otherwise the poster frame stays as a still background.
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (calm || saveData) return;
    const start = () => {
      if (v.readyState >= 1 && v.currentTime !== 0) v.currentTime = 0;
      v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    };
    // Roll the trailer from its first frame the moment the loader glitches
    // out, so the first title card lands as the loader breaks apart.
    const loader = document.getElementById("auth-loader");
    const gone = (el: HTMLElement) => el.classList.contains("is-leaving") || el.style.display === "none";
    if (!loader || gone(loader)) {
      start();
      return;
    }
    const mo = new MutationObserver(() => {
      if (gone(loader)) {
        mo.disconnect();
        start();
      }
    });
    mo.observe(loader, { attributes: true, attributeFilter: ["class", "style"] });
    return () => mo.disconnect();
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {});
    else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <section className="np-hero" id="top">
      <div className="np-hero-video" aria-hidden>
        <video ref={video} muted loop playsInline preload="metadata" poster={`${B}/video/hero-trailer-poster.jpg`}>
          <source src={`${B}/video/hero-trailer.webm`} type="video/webm" />
          <source src={`${B}/video/hero-trailer.mp4`} type="video/mp4" />
        </video>
      </div>
      <button
        type="button"
        className="np-video-toggle"
        onClick={toggle}
        aria-label={playing ? "Pause background video" : "Play background video"}
      >
        {playing ? <Pause size={16} strokeWidth={2.25} aria-hidden /> : <Play size={16} strokeWidth={2.25} aria-hidden />}
      </button>
      <div className="np-wrap">
        <div className="np-grid np-hero-stage">
          {/* The trailer carries the hero; the headline stays for search engines
              and screen readers only. */}
          <h1 className="sr-only">VALSYNC: the Android companion for VALORANT</h1>

          <div className="np-hero-phone np-phone-slot" data-phone-slot="hero">
            <InteractivePhone priority />
          </div>

          <div className="np-hero-copy">
            <div className="np-actions">
              <a className="np-btn" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
                <PlayDownloadIcon size={18} />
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
