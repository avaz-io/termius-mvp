"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HeroBackdrop } from "@/components/hero-backdrop";
import { useI18n } from "@/components/i18n-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// Temporary home page used to check the layout. Replaced by the landing page later.
export function HomePlaceholder() {
  const { t } = useI18n();

  return (
    // -mt-16 pt-16 slides the hero under the transparent navbar so the backdrop fills the top.
    <section className="relative isolate -mt-16 flex flex-1 flex-col overflow-hidden pt-16">
      <HeroBackdrop />
      <div className="page-container flex flex-1 flex-col items-center justify-center py-20 text-center sm:py-28">
        <Badge
          variant="outline"
          className="mb-6 bg-card/80 px-3 py-1 text-sm text-heading shadow-soft backdrop-blur-sm"
        >
          {t("home.badge")}
        </Badge>
        <h1 className="max-w-3xl text-4xl leading-[1.05] font-extrabold sm:text-6xl lg:text-7xl">
          {t("home.title")}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
          {t("home.subtitle")}
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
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
    </section>
  );
}
