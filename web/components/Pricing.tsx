"use client";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import TwoTone from "./TwoTone";
import PlayDownloadIcon from "./hud/PlayDownloadIcon";

const dev = process.env.NODE_ENV === "development";
const PLAY_URL = "https://play.google.com/store/apps/details?id=com.valsync.app";
const FX_URL = "https://open.er-api.com/v6/latest/USD";

type Billing = "monthly" | "yearly";
type PriceKey =
  | "premium_monthly"
  | "premium_yearly"
  | "premium_plus_monthly"
  | "premium_plus_yearly"
  | "lifetime";

// Exact Google Play Console prices by currency (retrieved from Play Console for com.valsync.app).
const PLAY_PRICES: Record<string, Record<PriceKey, number>> = {
  USD: { premium_monthly: 1.99, premium_yearly: 17.99, premium_plus_monthly: 4.99, premium_plus_yearly: 34.99, lifetime: 59.99 },
  EUR: { premium_monthly: 2.09, premium_yearly: 18.99, premium_plus_monthly: 5.49, premium_plus_yearly: 38.99, lifetime: 64.99 },
  GBP: { premium_monthly: 1.79, premium_yearly: 15.99, premium_plus_monthly: 4.59, premium_plus_yearly: 32.49, lifetime: 55.99 },
  TRY: { premium_monthly: 114.99, premium_yearly: 1049.99, premium_plus_monthly: 304.99, premium_plus_yearly: 2139.99, lifetime: 3669.99 },
  EGP: { premium_monthly: 119.99, premium_yearly: 1049.99, premium_plus_monthly: 309.99, premium_plus_yearly: 2149.99, lifetime: 3699.99 },
  SAR: { premium_monthly: 8.59, premium_yearly: 77.99, premium_plus_monthly: 21.99, premium_plus_yearly: 149.99, lifetime: 259.99 },
  AED: { premium_monthly: 7.69, premium_yearly: 68.99, premium_plus_monthly: 18.99, premium_plus_yearly: 134.99, lifetime: 229.99 },
  BRL: { premium_monthly: 9.99, premium_yearly: 92.99, premium_plus_monthly: 27.99, premium_plus_yearly: 199.99, lifetime: 339.99 },
  INR: { premium_monthly: 230, premium_yearly: 2050, premium_plus_monthly: 550, premium_plus_yearly: 3850, lifetime: 6600 },
  JPY: { premium_monthly: 340, premium_yearly: 3060, premium_plus_monthly: 880, premium_plus_yearly: 6200, lifetime: 10600 },
  KRW: { premium_monthly: 3000, premium_yearly: 27000, premium_plus_monthly: 7500, premium_plus_yearly: 50000, lifetime: 89000 },
  CAD: { premium_monthly: 2.79, premium_yearly: 24.99, premium_plus_monthly: 6.99, premium_plus_yearly: 49.99, lifetime: 85.99 },
  AUD: { premium_monthly: 3.09, premium_yearly: 27.99, premium_plus_monthly: 8.49, premium_plus_yearly: 58.99, lifetime: 99.99 },
  CHF: { premium_monthly: 1.60, premium_yearly: 15.00, premium_plus_monthly: 4.30, premium_plus_yearly: 30.00, lifetime: 50.00 },
  SGD: { premium_monthly: 2.98, premium_yearly: 24.98, premium_plus_monthly: 6.99, premium_plus_yearly: 48.99, lifetime: 84.98 },
};

// Built-in fallback FX rates (per 1 USD) for currencies without a hardcoded Play Console entry.
const FALLBACK_FX: Record<string, number> = {
  PLN: 4.05,
  MXN: 20.2,
  IDR: 15900,
  PHP: 58.5,
  THB: 34.5,
  VND: 25400,
  UAH: 41.5,
  SEK: 10.9,
  NOK: 11.1,
  DKK: 7.1,
  CZK: 23.9,
  HUF: 392,
  RON: 4.72,
  ZAR: 18.1,
};

const CURRENCIES: { code: string; label: string }[] = [
  { code: "USD", label: "USD · US Dollar" },
  { code: "EUR", label: "EUR · Euro" },
  { code: "GBP", label: "GBP · British Pound" },
  { code: "TRY", label: "TRY · Turkish Lira" },
  { code: "EGP", label: "EGP · Egyptian Pound" },
  { code: "SAR", label: "SAR · Saudi Riyal" },
  { code: "AED", label: "AED · UAE Dirham" },
  { code: "BRL", label: "BRL · Brazilian Real" },
  { code: "INR", label: "INR · Indian Rupee" },
  { code: "JPY", label: "JPY · Japanese Yen" },
  { code: "KRW", label: "KRW · South Korean Won" },
  { code: "CAD", label: "CAD · Canadian Dollar" },
  { code: "AUD", label: "AUD · Australian Dollar" },
  { code: "CHF", label: "CHF · Swiss Franc" },
  { code: "SGD", label: "SGD · Singapore Dollar" },
  { code: "PLN", label: "PLN · Polish Zloty" },
  { code: "MXN", label: "MXN · Mexican Peso" },
  { code: "IDR", label: "IDR · Indonesian Rupiah" },
  { code: "PHP", label: "PHP · Philippine Peso" },
  { code: "THB", label: "THB · Thai Baht" },
  { code: "VND", label: "VND · Vietnamese Dong" },
  { code: "UAH", label: "UAH · Ukrainian Hryvnia" },
  { code: "SEK", label: "SEK · Swedish Krona" },
  { code: "NOK", label: "NOK · Norwegian Krone" },
  { code: "DKK", label: "DKK · Danish Krone" },
  { code: "CZK", label: "CZK · Czech Koruna" },
  { code: "HUF", label: "HUF · Hungarian Forint" },
  { code: "RON", label: "RON · Romanian Leu" },
  { code: "ZAR", label: "ZAR · South African Rand" },
];

const ZERO_DECIMALS = new Set(["JPY", "KRW", "IDR", "VND", "HUF"]);

function formatMoney(amount: number, currency: string, approximate: boolean): string {
  const digits = ZERO_DECIMALS.has(currency) ? 0 : 2;
  const rounded = digits === 0 ? Math.round(amount) : amount;
  try {
    const formatted = new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(rounded);
    return approximate ? `~${formatted}` : formatted;
  } catch {
    return `${approximate ? "~" : ""}${currency} ${rounded.toFixed(digits)}`;
  }
}

type PlanSpec = {
  id: "free" | "premium" | "premium_plus" | "lifetime";
  featureCount: number;
  featured?: boolean;
};

const PLANS: PlanSpec[] = [
  { id: "free", featureCount: 5 },
  { id: "premium", featureCount: 4 },
  { id: "premium_plus", featureCount: 4, featured: true },
  { id: "lifetime", featureCount: 4 },
];

export default function Pricing() {
  const { t } = useI18n();
  const [billing, setBilling] = useState<Billing>("monthly");
  const [currency, setCurrency] = useState<string>("USD");
  const [fxRates, setFxRates] = useState<Record<string, number>>(FALLBACK_FX);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(FX_URL, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { rates?: Record<string, number> } | null) => {
        if (data?.rates) setFxRates((prev) => ({ ...prev, ...data.rates }));
      })
      .catch(() => {
        // Keep built-in fallback rates when offline or blocked.
      });
    return () => ctrl.abort();
  }, []);

  const isExactPlay = currency in PLAY_PRICES;

  function renderPrice(planId: PlanSpec["id"]): { amount: string; period: string } {
    if (planId === "free") {
      return { amount: t("pricing.free_price"), period: "" };
    }
    const key: PriceKey =
      planId === "lifetime"
        ? "lifetime"
        : planId === "premium"
          ? billing === "monthly"
            ? "premium_monthly"
            : "premium_yearly"
          : billing === "monthly"
            ? "premium_plus_monthly"
            : "premium_plus_yearly";

    const period =
      planId === "lifetime" ? "" : billing === "monthly" ? "/mo" : "/yr";

    if (isExactPlay) {
      return {
        amount: formatMoney(PLAY_PRICES[currency][key], currency, false),
        period,
      };
    }
    const usdAmount = PLAY_PRICES.USD[key];
    const rate = fxRates[currency] ?? 1;
    return {
      amount: formatMoney(usdAmount * rate, currency, true),
      period,
    };
  }

  return (
    <section className="np-section np-price" id="pricing">
      <span className="np-slab-layer" aria-hidden><span className="np-slab np-slab--left" /></span>
      <div className="np-wrap">
        <div className="np-plans-head">
          <span className="np-label">{t("pricing.eyebrow")}</span>
          <h2 className="np-display np-h2">
            <TwoTone text={t("pricing.title")} />
          </h2>
          <p className="np-lead">{t("pricing.lead")}</p>
        </div>

        <div className="np-plans-controls">
          <div className="np-billing-wrap">
            <div className="np-billing-toggle" role="group" aria-label="Billing period">
              <button
                type="button"
                className={billing === "monthly" ? "is-active" : ""}
                aria-pressed={billing === "monthly"}
                onClick={() => setBilling("monthly")}
              >
                {t("pricing.toggle_monthly")}
              </button>
              <button
                type="button"
                className={billing === "yearly" ? "is-active" : ""}
                aria-pressed={billing === "yearly"}
                onClick={() => setBilling("yearly")}
              >
                {t("pricing.toggle_yearly")}
              </button>
            </div>
            <span className="np-plan-tag">{t("pricing.yearly_save")}</span>
          </div>

          <div className="np-currency-wrap">
            <label className="np-label" htmlFor="np-currency">
              {t("pricing.currency_label")}
            </label>
            <select
              id="np-currency"
              className="np-currency-select"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <span className="np-currency-status">
              {isExactPlay ? t("pricing.rate_exact") : t("pricing.rate_fx")}
            </span>
          </div>
        </div>

        <div className="np-plans-grid">
          {PLANS.map((plan) => {
            const base = `pricing.plans.${plan.id}`;
            const features = Array.from(
              { length: plan.featureCount },
              (_, i) => t(`${base}.feature_${i + 1}`),
            );
            const { amount, period } = renderPrice(plan.id);
            const cadence =
              plan.id === "premium" || plan.id === "premium_plus"
                ? t(`${base}.cadence_${billing}`)
                : t(`${base}.cadence`);

            return (
              <article
                key={plan.id}
                className={`np-plan${plan.featured ? " np-plan--featured" : ""}`}
              >
                <header className="np-plan-head">
                  <div className="np-plan-top">
                    <h3 className="np-label">{t(`${base}.name`)}</h3>
                    {plan.featured && (
                      <span className="np-plan-tag">{t(`${base}.badge`)}</span>
                    )}
                  </div>
                  <p className="np-display np-plan-price">
                    <span>{amount}</span>
                    {period && <span className="np-plan-period">{period}</span>}
                  </p>
                  <p className="np-plan-cadence">{cadence}</p>
                  <p className="np-plan-desc">{t(`${base}.description`)}</p>
                </header>

                <ul className="np-features np-plan-features">
                  {features.map((f) => (
                    <li key={f}>
                      <Check size={16} strokeWidth={2.25} aria-hidden />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="np-plan-actions">
                  <a
                    className={`np-btn np-btn--sm${plan.featured ? "" : " np-btn--ghost"}`}
                    href={PLAY_URL}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <PlayDownloadIcon size={16} />
                    {t(`${base}.cta`)}
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <div className="np-plans-foot">
          <p className="np-fine">{t("pricing.note")}</p>
          <a className="np-link" href={dev ? "/pc" : "pc.html"}>
            {t("pricing.pc_link")}
          </a>
        </div>
      </div>
    </section>
  );
}
