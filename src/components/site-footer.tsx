"use client";

import { Info } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { LogoMark } from "@/components/logo";

export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="bg-navy text-sm text-white/70">
      <div className="page-container flex flex-col gap-4 pt-8 pb-24 md:flex-row md:items-center md:justify-between">
        <p className="flex items-center gap-3">
          <LogoMark onDark className="size-7" />
          <span>
            <span className="font-semibold text-white">Termius</span>
            <span aria-hidden="true"> · </span>
            {t("footer.pilot")}
          </span>
        </p>
        <p className="flex items-start gap-2 md:items-center">
          <Info className="mt-0.5 size-4 shrink-0 text-orange md:mt-0" aria-hidden="true" />
          {t("footer.dataNote")}
        </p>
      </div>
    </footer>
  );
}
