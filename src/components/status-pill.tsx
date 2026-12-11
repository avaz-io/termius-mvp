"use client";

import { TriangleAlert } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { LEVEL_LABEL, type QueueLevel } from "@/lib/queue";
import { cn } from "@/lib/utils";

const STYLES: Record<QueueLevel, string> = {
  short: "bg-success/12 text-success ring-success/25",
  medium: "bg-warning/12 text-warning ring-warning/25",
  long: "bg-danger/12 text-danger ring-danger/25",
  down: "bg-danger text-white ring-danger",
};

const DOT: Record<QueueLevel, string> = {
  short: "bg-success",
  medium: "bg-warning",
  long: "bg-danger",
  down: "bg-white",
};

/** Colour-coded wait status: green < 15 min, amber 15–45, red 45+ or system down. */
export function StatusPill({
  level,
  size = "sm",
  className,
}: {
  level: QueueLevel;
  size?: "sm" | "lg";
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full font-semibold whitespace-nowrap ring-1 ring-inset",
        size === "lg" ? "px-3.5 py-1.5 text-sm" : "px-2.5 py-1 text-xs",
        STYLES[level],
        className,
      )}
    >
      {level === "down" ? (
        <TriangleAlert className={size === "lg" ? "size-4" : "size-3.5"} aria-hidden="true" />
      ) : (
        <span className={cn("size-2 rounded-full", DOT[level])} aria-hidden="true" />
      )}
      {t(LEVEL_LABEL[level])}
    </span>
  );
}
