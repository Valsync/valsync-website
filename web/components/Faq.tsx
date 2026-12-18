"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";
import { easeOut } from "./hud/motion";

const IDS = ["1", "2", "3", "4", "5", "6"] as const;

export default function Faq() {
  const { t } = useI18n();
  const [open, setOpen] = useState<string | null>("1");

  return (
    <section className="np-section" id="faq">
      <div className="np-wrap np-grid">
        <h2 className="np-display np-h2 np-faq-title"><span className="np-tt-a">{t("faq.title_pre")}</span> <span className="np-tt-b">{t("faq.title_post")}</span></h2>

        <div className="np-faq-list">
          {IDS.map((id) => {
            const isOpen = open === id;
            return (
              <div className="np-faq-item" key={id}>
                <h3>
                  <button
                    className="np-faq-q"
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${id}`}
                    onClick={() => setOpen(isOpen ? null : id)}
                  >
                    <span>{t(`faq.q${id}`)}</span>
                    <span className="np-faq-sign" aria-hidden />
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="np-faq-a"
                      id={`faq-a-${id}`}
                      role="region"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.34, ease: easeOut }}
                    >
                      <p>{t(`faq.a${id}`)}</p>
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
