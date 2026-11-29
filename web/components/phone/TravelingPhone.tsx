"use client";
import { useEffect, useRef, useState } from "react";
import InteractivePhone from "./InteractivePhone";

/**
 * One phone for the whole page. It sits in the hero's slot, then, as the
 * visitor scrolls, flies into the screen gallery's slot and docks there,
 * turning a little on the way. The slots keep a static phone of their own;
 * while this one is flying they are hidden (html[data-phone-travel]), and
 * under reduced motion the traveller never starts, so the static phones stay.
 */
export default function TravelingPhone() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    const a = document.querySelector<HTMLElement>('[data-phone-slot="hero"]');
    const b = document.querySelector<HTMLElement>('[data-phone-slot="screens"]');
    const body = document.querySelector<HTMLElement>(".np-screens-body");
    if (!el || !a || !b || !body) return;

    document.documentElement.setAttribute("data-phone-travel", "");
    setOn(true);

    let raf = 0;
    const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const place = () => {
      raf = 0;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 60;
      const bodyTop = body.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, bodyTop - navH - 32);
      const p = Math.min(1, Math.max(0, window.scrollY / span));
      const e = ease(p);
      const x = ra.left + (rb.left - ra.left) * e;
      const y = ra.top + (rb.top - ra.top) * e;
      const w = ra.width + (rb.width - ra.width) * e;
      const arc = Math.sin(Math.PI * e);
      el.style.width = `${w}px`;
      el.style.transform =
        `translate3d(${x}px, ${y}px, 0) perspective(1400px) rotateY(${-16 * arc}deg) rotateZ(${-5 * arc}deg) scale(${1 + 0.05 * arc})`;
      el.style.opacity = "1";
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    const ro = new ResizeObserver(queue);
    ro.observe(a);
    ro.observe(b);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      ro.disconnect();
      cancelAnimationFrame(raf);
      document.documentElement.removeAttribute("data-phone-travel");
    };
  }, []);

  return (
    <div ref={ref} className="np-traveller" aria-hidden={!on || undefined} style={{ opacity: 0 }}>
      {on && <InteractivePhone priority />}
    </div>
  );
}
