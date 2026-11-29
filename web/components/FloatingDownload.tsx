"use client";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";
const SIZE = 52;
const PHONE_BP = 760;

type Spot = { left: number; top: number };

/**
 * The hero's Google Play button, carried along the page. When the hero button
 * scrolls away it folds into a red circle and settles where it can't sit on
 * text: in the empty right margin, outside the content column, on desktop;
 * in a gap opened in the middle of the tab bar on phones. It steps aside
 * whenever another Google Play button is on screen, so there is never two.
 */
export default function FloatingDownload() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(false);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [from, setFrom] = useState<DOMRect | null>(null);

  const measure = useCallback((): Spot => {
    const w = document.documentElement.clientWidth;
    const h = window.innerHeight;
    if (w <= PHONE_BP) {
      // Centre of the floating tab bar (12px from the bottom, ~58px tall).
      return { left: w / 2 - SIZE / 2, top: h - 12 - 29 - SIZE / 2 };
    }
    // Middle of the right margin: the space between the content edge and the
    // viewport edge, never over the content column.
    const wrap = document.querySelector<HTMLElement>(".np-hero .np-wrap");
    let right = w;
    if (wrap) {
      const cs = getComputedStyle(wrap);
      right = wrap.getBoundingClientRect().right - parseFloat(cs.paddingRight || "0");
    }
    const margin = w - right;
    const left = margin >= SIZE + 8 ? right + (margin - SIZE) / 2 : w - SIZE - 6;
    return { left, top: h / 2 - SIZE / 2 };
  }, []);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>(".np-hero .np-btn");
    const others = Array.from(document.querySelectorAll<HTMLElement>('main a.np-btn[href*="play.google.com"]'));
    if (!hero) return;
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target);
          else {
            visible.delete(e.target);
            if (e.target === hero) setFrom(e.boundingClientRect);
          }
        }
        setShow(visible.size === 0 && window.scrollY > 120);
      },
      { rootMargin: "-64px 0px 0px 0px" },
    );
    others.forEach((el) => io.observe(el));
    if (!others.includes(hero)) io.observe(hero);
    const onResize = () => setSpot(measure());
    onResize();
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [measure]);

  // Open the gap in the phone tab bar only while the circle is docked there.
  useEffect(() => {
    const root = document.documentElement;
    if (show) root.setAttribute("data-fab", "");
    else root.removeAttribute("data-fab");
    return () => root.removeAttribute("data-fab");
  }, [show]);

  if (!spot) return null;
  const f = from;
  const initial =
    f && !reduce
      ? { x: f.left - spot.left, y: f.top - spot.top, width: f.width, height: f.height, borderRadius: 0, opacity: 1 }
      : { x: 0, y: 0, width: SIZE, height: SIZE, borderRadius: SIZE / 2, opacity: 0, scale: 0.6 };

  // Portalled to <body>: <main> is its own stacking layer, which would keep
  // the circle under the phone tab bar.
  return createPortal(
    <AnimatePresence>
      {show && (
        <motion.a
          key="fab"
          className="np-fab"
          href={PLAY_URL}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={t("fcta.download")}
          title={t("fcta.download")}
          style={{ left: spot.left, top: spot.top }}
          initial={initial}
          animate={{ x: 0, y: 0, width: SIZE, height: SIZE, borderRadius: SIZE / 2, opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ duration: reduce ? 0.2 : 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <PlayDownloadIcon size={20} />
          <motion.span
            className="np-fab-label"
            initial={{ opacity: f && !reduce ? 1 : 0 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            aria-hidden
          >
            {t("fcta.download")}
          </motion.span>
        </motion.a>
      )}
    </AnimatePresence>,
    document.body,
  );
}
