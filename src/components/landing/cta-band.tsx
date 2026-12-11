"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui/button";

export function CtaBand() {
  const { t } = useI18n();

  return (
    <section className="pb-20 sm:pb-28">
      <div className="page-container">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-navy px-6 py-14 text-center shadow-lift ring-1 ring-white/10 sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="absolute -top-32 left-1/2 -z-10 size-[36rem] -translate-x-1/2 rounded-full bg-orange/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-40 -left-20 -z-10 size-[28rem] rounded-full bg-[#3b6fe0]/25 blur-3xl"
            />
            <h2 className="mx-auto max-w-3xl text-3xl leading-tight font-extrabold text-white sm:text-5xl">
              {t("cta.title")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">{t("cta.body")}</p>
            <Button asChild variant="cta" size="xl" className="mt-9">
              <Link href="/centres">
                {t("cta.button")}
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
