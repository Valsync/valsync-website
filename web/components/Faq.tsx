"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { easeOut } from "./hud/motion";

const QUESTIONS = [
  ["Do I need a Riot account?", "Public reference content and this prototype need no account. Personal stats, loadout, party, social and Premier features require Riot sign-in in the Android app."],
  ["Which platforms does Valsync support?", "Valsync is an Android app. This website provides product information and an illustrative reviewer walkthrough."],
  ["What can I check in the app?", "The current navigation covers Home, History, Loadout, Party, Social, Wiki and Premier. Personal store and Night Market tracking have been removed."],
  ["Can I see opponents before a match?", "No. During agent select, the app shows the player and allies. It does not identify or analyze opponents before a match starts."],
  ["Can I manage a party?", "The signed-in player can create or join a party, invite friends, share a code and start matchmaking. These actions use Riot's internal services and require Riot review."],
  ["How does Valsync handle data?", "Riot tokens are encrypted on the Android device. The app also uses optional analytics, ads, support services and local chat history. Read the Privacy Policy for details."],
] as const;

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="np-section" id="faq">
      <div className="np-wrap np-grid">
        <h2 className="np-display np-h2 np-faq-title"><span className="np-tt-a">Questions before</span> <span className="np-tt-b">you install.</span></h2>

        <div className="np-faq-list">
          {QUESTIONS.map(([q, a], i) => {
            const isOpen = open === i;
            return (
              <div className="np-faq-item" key={q}>
                <h3>
                  <button
                    className="np-faq-q"
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                  >
                    <span>{q}</span>
                    <span className="np-faq-sign" aria-hidden />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="np-faq-a"
                      id={`faq-a-${i}`}
                      role="region"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.34, ease: easeOut }}
                    >
                      <p>{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
