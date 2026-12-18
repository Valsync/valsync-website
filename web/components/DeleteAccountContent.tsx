"use client";
import { useI18n } from "@/lib/i18n";
import BracketLabel from "./hud/BracketLabel";

export default function DeleteAccountContent() {
  const { t, th } = useI18n();
  return (
    <main id="content" className="legal-page">
      <section className="legal-head">
        <div className="container">
          <BracketLabel tone="red">{t("deleteAccount.eyebrow")}</BracketLabel>
          <h1 className="t-display-lg" style={{ marginTop: 16 }}>{t("deleteAccount.title")}</h1>
        </div>
      </section>
      <section className="legal-body">
        <div className="container legal-grid">
          <article className="legal-article">
            <h2 className="legal-h">{t("deleteAccount.h1")}</h2>
            <p className="legal-p">{t("deleteAccount.p1")}</p>
            <h2 className="legal-h">{t("deleteAccount.h2")}</h2>
            <p className="legal-p" dangerouslySetInnerHTML={th("deleteAccount.p2")} />
            <h2 className="legal-h">{t("deleteAccount.h3")}</h2>
            <p className="legal-p" dangerouslySetInnerHTML={th("deleteAccount.p3")} />
          </article>
        </div>
      </section>
    </main>
  );
}
