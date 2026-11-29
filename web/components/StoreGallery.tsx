"use client";
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Mark from "./hud/Mark";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";

const B = process.env.NEXT_PUBLIC_BASE_PATH;
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";

// The Google Play listing art, in listing order. Alt text carries each
// card's own headline and subline.
const SHOTS = [
  ["01-store", "Your store. Anywhere. Daily offers, bundles and Night Market."],
  ["02-rank", "Your next rank starts here. Rank progress and your lobby at a glance."],
  ["03-social", "Stay close to your squad. Friend presence at a glance."],
  ["04-matches", "Understand your performance. Match history and personal stats."],
  ["05-wiki", "Know your agents. Agents, weapons, maps and more."],
  ["06-party", "Run your party. Party status, game modes and party codes."],
  ["07-vct", "Follow the competition. VCT schedules, results and brackets."],
  ["08-loadout", "Make it your loadout. Skins, buddies and weapon previews."],
] as const;

export default function StoreGallery() {
  const track = useRef<HTMLUListElement>(null);

  const step = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    const w = card ? card.getBoundingClientRect().width + 20 : 320;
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
            <span className="np-tt-a">Everything you check.</span>{" "}
            <span className="np-tt-b">One app.</span>
          </h2>
          <p className="np-sub">Store, rank, squad, stats, wiki, party, VCT and loadout</p>
          <p className="np-label">Independent VALORANT companion</p>
        </header>

        <div className="np-store-rail">
          <ul className="np-store-track" ref={track} aria-label="VALSYNC on Google Play: listing screenshots">
            {SHOTS.map(([file, alt]) => (
              <li key={file}>
                <img src={`${B}/img/store/${file}.webp`} alt={alt} width="720" height="1280" loading="lazy" decoding="async" />
              </li>
            ))}
          </ul>
          <div className="np-store-controls">
            <button type="button" onClick={() => step(-1)} aria-label="Previous screenshots">
              <ChevronLeft size={20} strokeWidth={2.25} aria-hidden />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next screenshots">
              <ChevronRight size={20} strokeWidth={2.25} aria-hidden />
            </button>
            <a className="np-btn" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
              <PlayDownloadIcon size={18} />
              See it on Google Play
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
