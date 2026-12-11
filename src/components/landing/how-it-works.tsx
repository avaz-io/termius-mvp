"use client";

import { BellRing, CalendarCheck, ChevronRight, Radio } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { SectionHeading } from "@/components/landing/section-heading";
import { Reveal } from "@/components/motion";
import type { TKey } from "@/lib/i18n";

const STEPS: { icon: typeof Radio; title: TKey; body: TKey }[] = [
  { icon: Radio, title: "how.step1.title", body: "how.step1.body" },
  { icon: CalendarCheck, title: "how.step2.title", body: "how.step2.body" },
  { icon: BellRing, title: "how.step3.title", body: "how.step3.body" },
];

export function HowItWorks() {
  const { t } = useI18n();

  return (
    <section id="how-it-works" className="border-y border-border/60 bg-card/60 py-20 sm:py-28">
      <div className="page-container">
        <Reveal>
          <SectionHeading eyebrow={t("how.eyebrow")} title={t("how.title")} />
        </Reveal>

        <ol className="mt-14 grid gap-5 md:grid-cols-3 md:gap-8">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="relative">
                <Reveal delay={i * 0.1} className="h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-border/70 bg-card p-6 shadow-soft sm:p-7">
                    <div className="flex items-center justify-between">
                      <span className="grid size-12 place-items-center rounded-2xl bg-orange/12 text-orange">
                        <Icon className="size-6" aria-hidden="true" />
                      </span>
                      <span className="text-sm font-semibold text-muted-foreground">
                        {t("how.step", { n: i + 1 })}
                      </span>
                    </div>
                    <h3 className="mt-6 text-xl font-bold">{t(step.title)}</h3>
                    <p className="mt-2 text-pretty text-muted-foreground">{t(step.body)}</p>
                  </div>
                </Reveal>
                {i < STEPS.length - 1 && (
                  <ChevronRight
                    aria-hidden="true"
                    className="absolute top-1/2 -right-7 hidden size-6 -translate-y-1/2 text-muted-foreground/50 md:block"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
