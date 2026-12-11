"use client";

import { useI18n } from "@/components/i18n-provider";
import { SectionHeading } from "@/components/landing/section-heading";
import { CountUp, FillBar, Reveal } from "@/components/motion";
import type { TKey } from "@/lib/i18n";

// Real results from our anonymous survey of 24 students (see CLAUDE.md).
const STATS: { value: number; label: TKey }[] = [
  { value: 71, label: "problem.unknown" },
  { value: 79, label: "problem.over30" },
  { value: 75, label: "problem.work" },
  { value: 63, label: "problem.return" },
];

export function ProblemSection() {
  const { t } = useI18n();

  return (
    <section className="py-20 sm:py-28">
      <div className="page-container">
        <Reveal>
          <SectionHeading
            eyebrow={t("problem.eyebrow")}
            title={t("problem.title")}
            subtitle={t("problem.subtitle")}
          />
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} className="h-full">
              <div className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-soft sm:p-7">
                <p className="text-5xl leading-none font-extrabold tracking-tight text-heading sm:text-6xl">
                  <CountUp to={stat.value} />
                  <span className="text-orange">%</span>
                </p>
                <p className="mt-4 flex-1 text-base text-pretty text-muted-foreground">
                  {t(stat.label)}
                </p>
                <FillBar percent={stat.value} className="mt-6" />
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="mt-6 text-center text-sm text-muted-foreground">{t("problem.caption")}</p>
        </Reveal>
      </div>
    </section>
  );
}
