"use client";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import SoonBadges from "./hud/SoonBadge";
import StoreIcon from "./hud/StoreIcon";

const dev = process.env.NODE_ENV === "development";
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";

export default function Footer() {
  const { t } = useI18n();
  const pathname = usePathname();
  const prefix = pathname === "/" ? "" : "/";
  const B = process.env.NEXT_PUBLIC_BASE_PATH;

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <span className="logo">
              <img className="logo-mark" src={`${B}/mr7gmipd-playstore.png`} alt="" />
              VALSYNC
            </span>
            <p className="t-body" style={{ marginTop: 14, maxWidth: "34ch" }}>
              {t("footer.left")}
            </p>
          </div>

          <div className="footer-col">
            <h4>{t("footer.product")}</h4>
            <a href={`${B}${prefix}#app`}>{t("nav.app")}</a>
            <a href={`${B}${prefix}#pricing`}>{t("nav.pricing")}</a>
            <a href={dev ? "/aim" : "aim.html"}>{t("nav.aim")}</a>
          </div>

          <div className="footer-col">
            <h4>{t("footer.elsewhere")}</h4>
            <a href={PLAY_URL} target="_blank" rel="noreferrer noopener">
              <StoreIcon store="play" size={14} />
              Google Play
            </a>
            <SoonBadges />
            <a href="https://discord.gg/5WHvNtskew" target="_blank" rel="noreferrer noopener">
              Discord
            </a>
            <a href="https://x.com/valsyncgg" target="_blank" rel="noreferrer noopener">
              X / Twitter
            </a>
            <a href={dev ? "/privacy" : "privacy.html"}>{t("nav.privacy")}</a>
            <a href={dev ? "/terms" : "terms.html"}>{t("nav.terms")}</a>
            <a href={dev ? "/delete-account" : "delete-account.html"}>{t("footer.delete_account")}</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="t-mono">
            {t("footer.copyright").replace("{year}", String(new Date().getFullYear()))}
          </p>
          <p className="t-mono">{t("footer.trademark")}</p>
        </div>
        <span className="footer-word" aria-hidden>VALSYNC</span>
      </div>
    </footer>
  );
}
