"use client";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import PhoneFrame from "../PhoneFrame";
import { SCREENS, usePhone, type Screen } from "./PhoneState";

const B = process.env.NEXT_PUBLIC_BASE_PATH;

// Tap targets in screenshot percentages (the captures are 540 x 1200). The
// bottom bar has eight icons, 66px apart from x = 5.
type Spot = { x: number; y: number; w: number; h: number; label: string; to?: Screen; note?: string };
const NAV_Y = 89.5;
const NAV_H = 6.6;
const nav = (i: number, label: string, to?: Screen, note?: string): Spot => ({
  x: ((5 + i * 66) / 540) * 100,
  y: NAV_Y,
  w: (66 / 540) * 100,
  h: NAV_H,
  label,
  to,
  note,
});
const BAR: Spot[] = [
  nav(0, "phone.label_home", "home"),
  nav(1, "phone.label_career", "career"),
  nav(2, "phone.label_store", undefined, "phone.store_note"),
  nav(3, "phone.label_loadout", "loadout"),
  nav(4, "phone.label_party", "party"),
  nav(5, "phone.label_social", undefined, "phone.social_note"),
  nav(6, "phone.label_wiki", undefined, "phone.wiki_note"),
  nav(7, "phone.label_premier", undefined, "phone.premier_note"),
];
const AGENT_TABS: Spot[] = [
  { x: 0, y: 5.8, w: 11, h: 5, label: "phone.label_back_career", to: "career" },
  { x: 24, y: 5.8, w: 20, h: 5, label: "phone.label_agent_id", to: "mastery" },
  { x: 50, y: 5.8, w: 20, h: 5, label: "phone.label_rewards", to: "rewards" },
];
const SPOTS: Record<Screen, Spot[]> = {
  home: [
    { x: 8, y: 23.7, w: 41, h: 5, label: "phone.label_open_lobby", to: "party" },
    { x: 50.7, y: 23.7, w: 41, h: 5, label: "phone.label_social", note: "phone.social_note" },
    ...BAR,
  ],
  career: [{ x: 3.7, y: 20.7, w: 92.5, h: 8, label: "phone.label_agent_mastery", to: "mastery" }, ...BAR],
  mastery: AGENT_TABS,
  rewards: AGENT_TABS,
  loadout: BAR,
  party: BAR,
};

/**
 * A phone that behaves like the app: tap the bottom bar, Open Lobby or Agent
 * Mastery to move between real screens, swipe sideways to change tabs, and
 * the screens slide the way the app's do. Screens the site has no capture of
 * answer with a small in-phone note instead of a dead tap.
 */
export default function InteractivePhone({ className, priority = false }: { className?: string; priority?: boolean }) {
  const { t } = useI18n();
  const { screen, dir, go, step } = usePhone();
  const reduce = useReducedMotion();
  const [note, setNote] = useState<string | null>(null);
  const [ripple, setRipple] = useState<{ x: number; y: number; k: number } | null>(null);
  const [touched, setTouched] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const tapCount = useRef(0);
  const noteTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Warm the other screens so the first tap never waits on the network.
  useEffect(() => {
    const id = setTimeout(() => {
      SCREENS.forEach((s) => {
        const img = new Image();
        img.src = `${B}/img/app-${s}.webp`;
      });
    }, 1500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => () => clearTimeout(noteTimer.current), []);

  const flash = (text: string) => {
    setNote(text);
    clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(() => setNote(null), 1800);
  };

  const press = (spot: Spot, e: React.MouseEvent<HTMLButtonElement>) => {
    setTouched(true);
    const box = e.currentTarget.parentElement!.getBoundingClientRect();
    tapCount.current += 1;
    setRipple({ x: e.clientX - box.left, y: e.clientY - box.top, k: tapCount.current });
    if (spot.to) go(spot.to);
    else if (spot.note) flash(t(spot.note));
  };

  const onDown = (e: ReactPointerEvent) => {
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: ReactPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      setTouched(true);
      step(dx < 0 ? 1 : -1);
    }
  };

  const slide = reduce
    ? { enter: { opacity: 0 }, center: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        enter: (d: number) => ({ x: d > 0 ? "100%" : "-100%" }),
        center: { x: "0%" },
        exit: (d: number) => ({ x: d > 0 ? "-28%" : "28%", opacity: 0.4 }),
      };

  return (
    <PhoneFrame className={className}>
      <div
        className="iphone"
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => (drag.current = null)}
        role="group"
        aria-roledescription={t("phone.roledescription")}
        aria-label={t("phone.aria_preview").replace("{screen}", t(`appGallery.${screen}.name`))}
      >
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.img
            key={screen}
            className="iphone-shot"
            src={`${B}/img/app-${screen}.webp`}
            alt={t(`appGallery.${screen}.alt`)}
            width="540"
            height="1200"
            draggable={false}
            fetchPriority={priority && screen === "home" ? "high" : undefined}
            custom={dir}
            variants={slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          />
        </AnimatePresence>

        {SPOTS[screen].map((s, i) => (
          <button
            key={`${screen}-${i}`}
            type="button"
            className="iphone-spot"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`, height: `${s.h}%` }}
            aria-label={t(s.label)}
            onClick={(e) => press(s, e)}
          />
        ))}

        {!touched && screen === "home" && (
          <span className="iphone-hint" style={{ left: "28.5%", top: "26.2%" }} aria-hidden />
        )}

        {ripple && <span key={ripple.k} className="iphone-ripple" style={{ left: ripple.x, top: ripple.y }} aria-hidden />}

        <AnimatePresence>
          {note && (
            <motion.span
              className="iphone-note"
              role="status"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.25 }}
            >
              {note}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </PhoneFrame>
  );
}
