"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <section className="page-container flex flex-1 flex-col items-center justify-center py-24 text-center">
      <p className="text-sm font-semibold tracking-widest text-orange">404</p>
      <h1 className="mt-3 text-3xl sm:text-4xl">{t("notFound.title")}</h1>
      <p className="mt-3 text-muted-foreground">{t("notFound.body")}</p>
      <Button asChild variant="outline" size="lg" className="mt-8">
        <Link href="/">
          <ArrowLeft aria-hidden="true" />
          {t("notFound.back")}
        </Link>
      </Button>
    </section>
  );
}
