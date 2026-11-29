"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download } from "lucide-react";
import StoreIcon from "./StoreIcon";

/**
 * The Google Play mark that turns into a download arrow, holds it for two
 * seconds, then turns back, on a loop. Every Play button shares the same
 * clock, so they flip together. Under reduced motion it stays the Play mark.
 */
const PLAY_HOLD = 3200;
const DOWNLOAD_HOLD = 2000;

export default function PlayDownloadIcon({ size = 18 }: { size?: number }) {
  const reduce = useReducedMotion();
  const [down, setDown] = useState(false);

  useEffect(() => {
    if (reduce) return;
    let id: ReturnType<typeof setTimeout>;
    const loop = (next: boolean) => {
      id = setTimeout(
        () => {
          setDown(next);
          loop(!next);
        },
        next ? PLAY_HOLD : DOWNLOAD_HOLD,
      );
    };
    // Align every instance to the same phase of a shared cycle.
    const cycle = PLAY_HOLD + DOWNLOAD_HOLD;
    const phase = Date.now() % cycle;
    if (phase < PLAY_HOLD) {
      id = setTimeout(() => {
        setDown(true);
        loop(false);
      }, PLAY_HOLD - phase);
    } else {
      id = setTimeout(() => {
        setDown(false);
        loop(true);
      }, cycle - phase);
    }
    return () => clearTimeout(id);
  }, [reduce]);

  return (
    <span className="pdi" style={{ width: size, height: size }} aria-hidden>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={down ? "down" : "play"}
          className="pdi-face"
          initial={{ y: down ? "-110%" : "110%", rotateX: 80, opacity: 0 }}
          animate={{ y: "0%", rotateX: 0, opacity: 1 }}
          exit={{ y: down ? "110%" : "-110%", rotateX: -80, opacity: 0 }}
          transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
        >
          {down ? <Download size={size} strokeWidth={2.5} /> : <StoreIcon store="play" size={size} />}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
