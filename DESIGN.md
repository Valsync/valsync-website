---
name: VALSYNC Website
description: Night Poster. Each section is a poster on black stock with one real app screen as its plate.
colors:
  stock: "#0B151D"
  stock-deep: "#08111A"
  surface: "#12212C"
  surface-high: "#182A37"
  bone: "#F7F4ED"
  bone-dim: "#CFDDE1"
  bone-faint: "#8FA3AB"
  index-off: "#3B5260"
  signal-red: "#FF4655"
  signal-red-hover: "#FF6B77"
  rule: "rgb(236 232 225 / 0.14)"
  rule-strong: "rgb(236 232 225 / 0.34)"
typography:
  display:
    fontFamily: "Big Shoulders Display, Arial Narrow, sans-serif"
    fontWeight: 800
    textTransform: uppercase
    lineHeight: 0.78-0.86
    letterSpacing: "-0.005em"
    sizes:
      hero: "clamp(4.25rem, 14vw, 13rem)"
      section: "clamp(3rem, 7.4vw, 7.25rem)"
      price-word: "clamp(7rem, 24vw, 22rem)"
      footer-word: "clamp(5rem, 25.5vw, 23rem)"
  body:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.125rem, 1.35vw, 1.375rem)"
    lineHeight: 1.42
  label:
    fontFamily: "Barlow Condensed"
    fontSize: "0.8125rem"
    fontWeight: 600
    letterSpacing: "0.08em"
    textTransform: uppercase
  numerals:
    fontFamily: "JetBrains Mono"
    use: "code and measured data only"
rounded:
  all: "0"
spacing:
  wrap: "1440px"
  gutter: "clamp(20px, 4vw, 56px)"
  column-gap: "clamp(12px, 1.6vw, 24px)"
  section: "clamp(80px, 10vw, 144px)"
components:
  button-primary:
    backgroundColor: "{colors.signal-red}"
    textColor: "{colors.stock}"
    hoverBackground: "{colors.bone}"
    minHeight: "52px"
    rounded: "0"
  button-ghost:
    backgroundColor: transparent
    border: "1px solid {colors.rule-strong}"
    textColor: "{colors.bone}"
  phone:
    case: "380 x 820 pt, 44pt corners, dark graphite"
    screen: "360 x 800 pt, 34pt corners, 9:20, uncropped"
    camera: "centred 10pt punch hole"
  strip:
    columns: 4
    divider: "1px {colors.rule}"
---

# Design System: VALSYNC Website

## 1. Overview

**North Star: "Night Poster."** Every section of the site is a poster printed on black stock. A poster has one statement set at poster scale and one image: here the image is always a real VALSYNC screen, printed as a plate on the grid. The system comes from the Swiss poster tradition (hard grid, huge condensed type, one spot colour), printed in reverse because the site is dark-first: a player opens it at night.

It replaces the earlier "Tactical Readout" HUD look (navy, cyan, gold, chamfered panels, scanlines). Code lives in `web/components/poster.css`; tokens in `web/app/globals.css` `:root`.

## 2. Colour: two inks

- **Stock** `#0B0B0C` is the ground everywhere. Surfaces step up in lightness only when a control needs it.
- **Bone** `#ECE8E1` is the ink: headlines, body, rules (at 14% and 34% alpha). Secondary text is `bone-dim`, tertiary `bone-faint`; both pass AA on stock.
- **Signal red** `#FF4655` is for actions: primary buttons, the active marker in the screen index, and the closing red field. Never decorative headings, never body text.
- The closing section is the one place red owns a whole region: text on it is stock black (about 6:1).
- Cyan and gold tokens remain only for the web companion and aim trainer surfaces. The home page and shared chrome use two inks.

## 3. Typography

- **Big Shoulders Display 800, uppercase** sets every headline at poster scale, line-height 0.78 to 0.86. The hero title overprints the plate; that overlap is the system's depth.
- **Barlow Condensed** for reading and labels. Labels are 13px, 600, tracked 0.08em, uppercase, and only label data (strip modules, footer columns). No eyebrow above a heading.
- **JetBrains Mono** only for code or measured figures, never as a "tech" costume.

## 4. Layout

- 12-column grid inside a 1440px wrap. Sections are separated by a 1px bone rule and generous vertical padding.
- **Phone:** every app screenshot sits in a CSS-drawn generic Android handset (`web/components/PhoneFrame.tsx`): 380 × 820 pt case, 360 × 800 pt screen at the screenshots' own 9:20 ratio so nothing is cropped, centred punch-hole camera, two right-side buttons, no brand marks. The case is the one place with physical depth (a soft drop shadow and edge highlight); everything else stays flat. It is an approximation, not a specific model.
- **Strip:** a row of identical modules (label over a display-type value) divided by 1px rules, read by sweeping. Four columns, two on phones.
- Breakpoints: 980px (hero and gallery restack), 860px (FAQ, pricing, close, nav), 720px (strip), 640px (phone hero order: title, copy, plate).

## 5. Components

- **Buttons:** square, 52px tall, Barlow 700 uppercase. Primary is red with stock text and turns bone on hover with a 2px lift. Ghost is a bone hairline. On the red field the primary turns black.
- **Text link:** uppercase Barlow with an underline that draws from 35% to full on hover.
- **Screen index:** the six app screen names as giant type in a ruled list; inactive names in `index-off`, the active one in bone with a small red square. Choosing one wipes the new screen onto the phone.
- **FAQ:** sticky title on the left, ruled list on the right, a drawn plus that rotates to a minus.
- **Footer:** columns, then the VALSYNC wordmark set whole across the full width.

## 6. Motion

One authored entrance: when the loader leaves, the hero title lines rise out of their masks, the phone lifts in, then copy and strip fade up. The only other motion is the plate wipe on screen change and hover feedback. Everything is visible by default and rests under `prefers-reduced-motion`.

## 7. Rules

- Two inks. Red is for actions.
- Square corners, no shadows, no gradients, no glass. Depth comes from overlap.
- No eyebrow labels over headings, no numbered section markers, no cards as page structure.
- Real app screens only; no mock dashboards or drawn devices.
- Focus ring: 2px bone outline, 3px offset (black on the red field).

## 8. Store-art layer (Nov 2026)

The site now wears the Google Play listing art (`VALSYNC/store-listing/2026-11-panorama`): navy ground `#0B151D` to `#101E29`, faint teal contour maps (`web/public/img/bg-topo.svg`, cut from the panorama source), red diagonal slabs on section edges, red diamond markers on hairlines at section corners, the spaced VALSYNC mark with a red bar, and two-tone headlines: first line bone, second line red (`web/components/TwoTone.tsx`; on the red close the second line is bone). The hero has no visible headline: the muted trailer (`web/public/video/hero-trailer.*`) leads, with a pause button, a still poster under reduced motion or Save-Data, and only the Google Play button and web app link over it. The store gallery section shows the eight listing images in a scroll-snap rail.

## 9. The live phone

The home page has one phone (`web/components/phone/`). It starts in the hero slot and, as the visitor scrolls, flies into the screen-gallery slot (cubic ease, a slight turn and lift at mid-flight) and docks there (`TravelingPhone.tsx`). The phone is interactive (`InteractivePhone.tsx`): the bottom bar, Open Lobby, Agent Mastery and the Agent ID / Rewards tabs are tap targets mapped onto the real screenshots; sideways swipes change tabs; screens slide like the app's; taps ripple; screens without a capture answer with a short "opens in the app" note. Hero phone, gallery index and docked phone share one state (`PhoneState.tsx`). Under reduced motion the flight is off and each slot keeps its own static, still-interactive phone.

## 10. The carried download button

When the hero's Google Play button scrolls away it folds into a 52px red circle (`web/components/FloatingDownload.tsx`) and glides to a place where it never sits on text: the empty right margin outside the content column on desktop, a gap opened in the middle of the tab bar on phones. It steps aside whenever another Google Play button is on screen. Every Google Play icon (`hud/PlayDownloadIcon.tsx`) flips to a download arrow, holds two seconds, and flips back, all on one shared clock; under reduced motion it stays the Play mark.
