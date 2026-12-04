"use client";
import { useI18n } from "@/lib/i18n";
import TwoTone from "./TwoTone";
import { LinuxIcon, WindowsIcon } from "./OsIcons";

// Hosted on the Oracle VM: /opt/valsync-downloads, behind its Caddy.
const RELEASE = "https://valsync.92-5-5-179.sslip.io/downloads/pc";
const WINDOWS_URL = `${RELEASE}/ValSync-PC-1.4.0-Windows-x64.zip`;
const LINUX_URL = `${RELEASE}/valsync-pc_1.4.0_amd64.deb`;
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";

/** ValSync PC downloads. The app itself checks for Premium+; this page says so up front. */
export default function PcDownload() {
  const { t } = useI18n();

  const stack = { display: "flex", flexDirection: "column", gap: "1.25rem", maxWidth: "46rem" } as const;
  return (
    <section className="np-section" id="pc">
      <div className="np-wrap" style={stack}>
        <h1 className="np-display np-h2"><TwoTone text={t("pc.title")} /></h1>
        <p className="np-lead">{t("pc.lead")}</p>
        <p className="np-lead"><strong>{t("pc.requires")}</strong></p>
        <div className="np-actions">
          <a className="np-btn" href={WINDOWS_URL}><WindowsIcon />{t("pc.windows")}</a>
          <a className="np-btn np-btn--ghost" href={LINUX_URL}><LinuxIcon />{t("pc.linux")}</a>
        </div>
        <p className="np-lead" style={{ opacity: 0.7 }}>{t("pc.version")}</p>
        <ol className="np-lead" style={{ paddingInlineStart: "1.25rem", display: "grid", gap: "0.5rem" }}>
          <li>{t("pc.step1")}</li>
          <li>{t("pc.step2")}</li>
          <li>{t("pc.step3")}</li>
        </ol>
        <div className="np-actions">
          <a className="np-btn np-btn--ghost" href={PLAY_URL} target="_blank" rel="noreferrer noopener">
            {t("pc.get_premium_plus")}
          </a>
        </div>
      </div>
    </section>
  );
}
