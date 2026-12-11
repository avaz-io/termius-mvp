"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { useI18n } from "@/components/i18n-provider";
import { HeroPreview } from "@/components/landing/hero-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function Hero() {
  const { t } = useI18n();

  return (
    // -mt-16 pt-16 slides the hero under the transparent navbar so the backdrop fills the top.
    <section className="relative isolate -mt-16 overflow-hidden pt-16">
      <HeroBackdrop />
      <div className="page-container grid items-center gap-14 py-16 sm:py-24 lg:min-h-[min(calc(100svh-4rem),56rem)] lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:py-20 xl:gap-20">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <Badge
            variant="outline"
            className="mb-6 bg-card/80 px-3 py-1 text-sm text-heading shadow-soft backdrop-blur-sm"
          >
            {t("home.badge")}
          </Badge>
          <h1 className="max-w-3xl text-4xl leading-[1.05] font-extrabold sm:text-6xl xl:text-7xl">
            {t("home.title")}
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
            {t("home.subtitle")}
          </p>
          <div className="mt-10 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild variant="cta" size="xl">
              <Link href="/centres">
                {t("home.ctaCentres")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="xl">
              <Link href="/#how-it-works">{t("nav.howItWorks")}</Link>
            </Button>
          </div>
        </div>

        <HeroPreview className="mx-auto w-full max-w-md lg:max-w-lg" />
      </div>
    </section>
  );
}
