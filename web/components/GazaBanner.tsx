"use client";
import { useI18n } from "@/lib/i18n";

export default function GazaBanner() {
  const { t } = useI18n();
  return (
    <aside className="gaza-banner" aria-label={t("gaza.aria")}>
      <p>{t("gaza.text")}</p>
    </aside>
  );
}
