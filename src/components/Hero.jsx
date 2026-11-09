import { ArrowDown } from "@phosphor-icons/react";
import { activeProviders, totalCreditUsd } from "../data/providers";
import Reveal from "./Reveal";
import { useI18n } from "../i18n";

/**
 * Editorial hero: headline with italic accent, CTA, ledger stats bar. Every
 * number is derived from provider data — no hardcoded audit timestamp.
 */
export default function Hero() {
  const { t, isCjk } = useI18n();
  const count = activeProviders.length;
  const verified = activeProviders.filter((p) => p.verification === "verified").length;
  const disputed = activeProviders.filter((p) => p.verification === "disputed").length;
  const disputePct = count ? ((disputed / count) * 100).toFixed(1) : "0.0";

  const accentClass = isCjk ? "font-semibold not-italic" : "font-normal italic";

  const stats = [
    { label: t("hero.stats.monitored"), value: t("hero.stats.active", { n: count }), sub: `• ${t("hero.stats.verifiedSub", { n: verified })}`, tone: "verified" },
    { label: t("hero.stats.value"), value: `$${totalCreditUsd.toLocaleString("en-US")}+`, sub: t("hero.stats.valueSub"), tone: "muted" },
    { label: t("hero.stats.dispute"), value: `${disputePct}%`, sub: t("hero.stats.disputeSub", { n: disputed }), tone: "disputed" },
  ];

  return (
    <section className="border-b border-line bg-canvas py-12 lg:py-16">
      <div className="site-shell flex flex-col items-center text-center">
        <Reveal>
          <h1 className="font-display mx-auto max-w-3xl text-4xl font-bold leading-[1.15] tracking-tight text-ink md:text-5xl">
            {t("hero.title.lead")}{" "}
            <em className={accentClass} style={{ color: "var(--accent-ink)" }}>
              {t("hero.title.accent")}
            </em>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted">
            {t("hero.body")}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#directory" className="cta-primary">
              {t("hero.cta.count", { n: count })}
              <ArrowDown size={17} weight="bold" />
            </a>
          </div>
        </Reveal>
        <Reveal delay={120} className="mt-12 w-full max-w-4xl">
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col items-center bg-card p-4 text-center">
                <dt className="label-caps text-muted">{s.label}</dt>
                <dd className="font-display mt-1 text-[22px] font-bold text-ink">{s.value}</dd>
                <dd
                  className="mt-0.5 font-mono text-[11px]"
                  style={{
                    color:
                      s.tone === "verified" || s.tone === "accent"
                        ? "var(--badge-verified-text)"
                        : s.tone === "disputed"
                          ? "var(--badge-disputed-text)"
                          : "var(--muted)",
                  }}
                >
                  {s.sub}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
