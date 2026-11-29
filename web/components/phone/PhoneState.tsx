"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

/** The app screens the site can show, in tab order (drives slide direction). */
export const SCREENS = ["home", "career", "mastery", "loadout", "party", "rewards"] as const;
export type Screen = (typeof SCREENS)[number];

type PhoneState = { screen: Screen; dir: 1 | -1; go: (s: Screen) => void; step: (d: 1 | -1) => void };

const Ctx = createContext<PhoneState | null>(null);

function useOwnState(): PhoneState {
  const [state, set] = useState<{ screen: Screen; dir: 1 | -1 }>({ screen: "home", dir: 1 });
  const go = useCallback(
    (s: Screen) =>
      set((prev) =>
        prev.screen === s ? prev : { screen: s, dir: SCREENS.indexOf(s) >= SCREENS.indexOf(prev.screen) ? 1 : -1 },
      ),
    [],
  );
  const step = useCallback(
    (d: 1 | -1) =>
      set((prev) => {
        const i = SCREENS.indexOf(prev.screen) + d;
        if (i < 0 || i >= SCREENS.length) return prev;
        return { screen: SCREENS[i], dir: d };
      }),
    [],
  );
  return useMemo(() => ({ ...state, go, step }), [state, go, step]);
}

/** One shared phone for the whole page: the hero phone and the gallery index stay in sync. */
export function PhoneProvider({ children }: { children: ReactNode }) {
  const value = useOwnState();
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** The shared phone state, or a local one when a page has no provider. */
export function usePhone(): PhoneState {
  const shared = useContext(Ctx);
  const own = useOwnState();
  return shared ?? own;
}
