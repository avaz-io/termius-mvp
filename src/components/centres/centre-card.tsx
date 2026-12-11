"use client";

import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { AnimatedValue } from "@/components/animated-number";
import { useI18n } from "@/components/i18n-provider";
import { StatusPill } from "@/components/status-pill";
import { formatUpdated, formatWait, isStale, LEVEL_TEXT, queueLevel, waitMinutes } from "@/lib/queue";
import type { CentreWithQueue } from "@/lib/types";
import { cn } from "@/lib/utils";

export function CentreCard({ centre, now }: { centre: CentreWithQueue; now: number }) {
  const { t } = useI18n();
  const queue = centre.queue_status;
  const waiting = queue?.waiting_count ?? 0;
  const minutes = waitMinutes(waiting, centre.avg_service_min);
  const level = queueLevel(minutes, queue?.is_down ?? false);

  return (
    <Link
      href={`/centres/${centre.slug}`}
      className={cn(
        "group flex h-full flex-col rounded-2xl border bg-card p-6 shadow-soft transition-all duration-200 hover:shadow-lift motion-safe:hover:-translate-y-1 sm:p-7",
        level === "down" ? "border-danger/50" : "border-border/70 hover:border-border",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold">{centre.name}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{centre.address}</span>
          </p>
        </div>
        {queue && <StatusPill level={level} />}
      </div>

      {queue ? (
        <div className="mt-7 grid grid-cols-2 items-end gap-4">
          <div>
            <p className="text-5xl leading-none font-extrabold tracking-tight text-heading">
              <AnimatedValue value={waiting} />
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t(waiting === 1 ? "queue.waitingOne" : "queue.waitingMany")}
            </p>
          </div>
          <div>
            <p className={cn("text-2xl leading-tight font-bold sm:text-3xl", LEVEL_TEXT[level])}>
              {queue.is_down ? (
                "—"
              ) : (
                <AnimatedValue value={minutes} display={formatWait(minutes, t)} />
              )}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">{t("queue.estimatedWait")}</p>
          </div>
        </div>
      ) : (
        <p className="mt-7 text-sm text-muted-foreground">—</p>
      )}

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-sm">
        {queue ? (
          <p className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <Clock className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {formatUpdated(queue.updated_at, now, t)}
              {isStale(queue.updated_at, now) && (
                <span className="text-warning"> · {t("updated.stale")}</span>
              )}
            </span>
          </p>
        ) : (
          <span />
        )}
        <span className="flex shrink-0 items-center gap-1 font-semibold text-heading">
          {t("centres.view")}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

export function CentreCardSkeleton() {
  return (
    <div className="h-full rounded-2xl border border-border/70 bg-card p-6 shadow-soft sm:p-7">
      <div className="flex justify-between gap-3">
        <div className="space-y-2">
          <div className="h-6 w-40 animate-pulse rounded-md bg-muted" />
          <div className="h-4 w-28 animate-pulse rounded-md bg-muted" />
        </div>
        <div className="h-6 w-24 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="mt-7 grid grid-cols-2 gap-4">
        <div className="h-16 animate-pulse rounded-lg bg-muted" />
        <div className="h-16 animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="mt-6 h-5 animate-pulse rounded-md border-t border-border/70 bg-muted" />
    </div>
  );
}
