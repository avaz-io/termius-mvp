"use client";

import { useI18n } from "@/components/i18n-provider";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const OPTIONS: { value: Locale; short: string; long: string }[] = [
  { value: "en", short: "EN", long: "EN" },
  { value: "uz", short: "UZ", long: "O'zbekcha" },
];

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-surface p-0.5 text-xs font-semibold",
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const active = option.value === locale;
        return (
          <button
            key={option.value}
            type="button"
            lang={option.value}
            aria-pressed={active}
            onClick={() => setLocale(option.value)}
            className={cn(
              "cursor-pointer rounded-full px-3 py-1.5 transition-colors",
              active
                ? "bg-white text-navy shadow-soft"
                : "text-muted-foreground hover:text-navy",
            )}
          >
            <span className="sm:hidden">{option.short}</span>
            <span className="hidden sm:inline">{option.long}</span>
          </button>
        );
      })}
    </div>
  );
}
