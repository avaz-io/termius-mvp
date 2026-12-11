"use client";

import Link from "next/link";
import { BellRing, Check } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { SectionHeading } from "@/components/landing/section-heading";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import type { TKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function Features({ keys, accent }: { keys: TKey[]; accent?: boolean }) {
  const { t } = useI18n();
  return (
    <ul className="mt-6 space-y-3">
      {keys.map((key) => (
        <li key={key} className="flex items-start gap-3">
          <span
            className={cn(
              "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
              accent ? "bg-orange text-white" : "bg-success/15 text-success",
            )}
          >
            <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
          </span>
          <span className="text-ink">{t(key)}</span>
        </li>
      ))}
    </ul>
  );
}

export function PricingSection() {
  const { t } = useI18n();

  return (
    <section className="py-20 sm:py-28">
      <div className="page-container">
        <Reveal>
          <SectionHeading eyebrow={t("pricing.eyebrow")} title={t("pricing.title")} />
        </Reveal>

        <div className="mx-auto mt-14 grid max-w-5xl gap-5 md:grid-cols-2 md:gap-6">
          <Reveal className="h-full">
            <div className="flex h-full flex-col rounded-3xl border border-border/70 bg-card p-7 shadow-soft sm:p-9">
              <h3 className="text-lg font-bold">{t("pricing.free.name")}</h3>
              <p className="mt-4 text-5xl font-extrabold tracking-tight text-heading">
                {t("pricing.free.price")}
              </p>
              <p className="mt-3 font-medium text-muted-foreground">{t("pricing.free.desc")}</p>
              <Features keys={["pricing.free.f1", "pricing.free.f2", "pricing.free.f3"]} />
              <div className="mt-auto pt-8">
                <Button asChild variant="outline" size="xl" className="w-full">
                  <Link href="/centres">{t("pricing.free.cta")}</Link>
                </Button>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="h-full">
            <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border-2 border-orange/60 bg-card p-7 shadow-lift sm:p-9">
              <div
                aria-hidden="true"
                className="absolute -top-24 -right-24 size-56 rounded-full bg-orange/15 blur-3xl"
              />
              <div className="flex items-center gap-2">
                <BellRing className="size-5 text-orange" aria-hidden="true" />
                <h3 className="text-lg font-bold">{t("pricing.alert.name")}</h3>
              </div>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
                <span className="text-5xl font-extrabold tracking-tight text-heading">
                  {t("pricing.alert.price")}
                </span>
                <span className="font-medium text-muted-foreground">{t("pricing.alert.per")}</span>
              </p>
              <p className="mt-3 font-semibold text-orange">{t("pricing.alert.desc")}</p>
              <Features keys={["pricing.alert.f1", "pricing.alert.f2", "pricing.alert.f3"]} accent />
              <div className="mt-auto pt-8">
                <Button asChild variant="cta" size="xl" className="w-full">
                  <Link href="/centres">{t("pricing.alert.cta")}</Link>
                </Button>
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  {t("pricing.alert.note")}
                </p>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            {t("pricing.footnote")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
