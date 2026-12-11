"use client";

import { BellRing, Clock } from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { LiveBadge } from "@/components/live-badge";
import { formatWait } from "@/lib/queue";
import { cn } from "@/lib/utils";

// Design preview of a centre card. Every number here is illustrative and the
// card says "Preview", so it is never mistaken for real queue data.
// 5 people × 7 min = ~35 min: amber, matching our own rule (15–45 min).
const PREVIEW = { waiting: 5, waitMinutes: 35, serving: 48, updatedMinAgo: 2 };

export function HeroPreview({ className }: { className?: string }) {
  const { t } = useI18n();

  return (
    <div className={cn("relative pb-16", className)}>
      <div className="relative motion-safe:animate-float">
        <div
          aria-hidden="true"
          className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-orange/15 blur-3xl dark:bg-orange/10"
        />
        <article
          aria-label={t("preview.label")}
          className="rounded-3xl border border-border/70 bg-card/90 p-6 shadow-lift backdrop-blur-md sm:p-7"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full border border-dashed border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
              {t("preview.label")}
            </span>
            <LiveBadge />
          </div>

          <p className="mt-5 text-sm font-medium text-muted-foreground">{t("preview.centre")}</p>

          <div className="mt-2 flex items-end gap-3">
            <span className="text-7xl leading-none font-extrabold tracking-tight text-heading tabular-nums sm:text-8xl">
              {PREVIEW.waiting}
            </span>
            <span className="pb-2 text-base font-medium text-muted-foreground">
              {t("queue.waitingMany")}
            </span>
          </div>

          {/* The queue itself: one dot per person, the next in line in orange */}
          <div className="mt-5 flex items-center gap-1.5" role="img" aria-label={t("preview.queue")}>
            {Array.from({ length: PREVIEW.waiting }, (_, i) => (
              <span
                key={i}
                style={{ "--i": i } as React.CSSProperties}
                className={cn(
                  "queue-dot size-3 rounded-full sm:size-3.5",
                  i === 0 ? "bg-orange" : "bg-heading/70",
                )}
              />
            ))}
          </div>

          <div className="mt-6 grid grid-cols-[1.35fr_1fr] gap-3">
            <div className="rounded-2xl bg-warning/10 p-4 ring-1 ring-warning/20 ring-inset">
              <p className="text-xs font-medium text-muted-foreground">{t("queue.estimatedWait")}</p>
              <p className="mt-1 text-xl leading-tight font-bold text-warning sm:text-[1.65rem]">
                {formatWait(PREVIEW.waitMinutes, t)}
              </p>
            </div>
            <div className="rounded-2xl bg-muted p-4">
              <p className="text-xs font-medium text-muted-foreground">{t("queue.nowServing")}</p>
              <p className="mt-1 text-xl leading-tight font-bold text-heading tabular-nums sm:text-[1.65rem]">
                #{PREVIEW.serving}
              </p>
            </div>
          </div>

          <p className="mt-5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" aria-hidden="true" />
            {t("updated.min", { n: PREVIEW.updatedMinAgo })}
          </p>
        </article>
      </div>

      {/* The paid "go now" alert, previewed as a phone notification */}
      <div className="absolute right-4 bottom-0 left-4 sm:right-auto sm:-left-6 sm:w-80">
        <div className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card/95 p-3.5 shadow-lift backdrop-blur-md">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-orange text-white">
            <BellRing className="size-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-heading">{t("preview.alertTitle")}</p>
            <p className="text-xs text-muted-foreground">{t("preview.alertBody")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
