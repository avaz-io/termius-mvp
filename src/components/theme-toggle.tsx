"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { setTheme } = useTheme();
  const { t } = useI18n();

  function toggle() {
    const root = document.documentElement;
    // Read the class instead of resolvedTheme: it is always right, even before hydration.
    const next = root.classList.contains("dark") ? "light" : "dark";
    root.classList.add("theme-transition");
    setTheme(next);
    window.setTimeout(() => root.classList.remove("theme-transition"), 300);
  }

  // Both icons are rendered and swapped with the dark: variant, so the server
  // HTML is the same in both themes (no hydration mismatch, no icon flash).
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={t("theme.toggle")}
      title={t("theme.toggle")}
      className={cn("relative rounded-full", className)}
    >
      <Sun
        aria-hidden="true"
        className="size-[1.15rem] scale-100 rotate-0 transition-transform duration-500 ease-out dark:scale-0 dark:-rotate-90"
      />
      <Moon
        aria-hidden="true"
        className="absolute size-[1.15rem] scale-0 rotate-90 transition-transform duration-500 ease-out dark:scale-100 dark:rotate-0"
      />
    </Button>
  );
}
