"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  ArrowLeft,
  CalendarClock,
  CalendarPlus,
  Clock,
  Lightbulb,
  MapPin,
  RotateCw,
  TriangleAlert,
  Users,
} from "lucide-react";
import { AnimatedValue } from "@/components/animated-number";
import { useI18n } from "@/components/i18n-provider";
import { LiveBadge } from "@/components/live-badge";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { useCentre } from "@/hooks/use-centre";
import { useNow } from "@/hooks/use-now";
import type { TKey } from "@/lib/i18n";
import {
  formatDay,
  formatTime,
  formatUpdated,
  formatWait,
  isStale,
  LEVEL_TEXT,
  nextFreeSlot,
  queueLevel,
  tashkentNow,
  waitMinutes,
  type QueueLevel,
} from "@/lib/queue";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

const LEVEL_BAR: Record<QueueLevel, string> = {
  short: "bg-success",
  medium: "bg-warning",
  long: "bg-danger",
  down: "bg-danger",
};

const ADVICE: Record<QueueLevel, TKey> = {
  short: "centre.goNow",
  medium: "centre.goMedium",
  long: "centre.goLater",
  down: "centre.goDown",
};

function BackLink() {
  const { t } = useI18n();
  return (
    <Link
      href="/centres"
      className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-heading"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {t("centre.back")}
    </Link>
  );
}

export function CentreLive({ slug }: { slug: string }) {
  const { t, locale } = useI18n();
  const { state, live, retry } = useCentre(slug);
  const now = useNow();

  const centreId = state.status === "ready" ? state.centre.id : null;
  useEffect(() => {
    if (centreId) track("centre_view", centreId);
  }, [centreId]);

  if (state.status === "loading") return <CentreLiveSkeleton />;

  if (state.status !== "ready") {
    const notFound = state.status === "not_found";
    return (
      <section className="page-container py-10 sm:py-14">
        <BackLink />
        <div className="mx-auto mt-16 max-w-md text-center">
          <h1 className="text-3xl">{t(notFound ? "centre.notFoundTitle" : "centre.errorTitle")}</h1>
          <p className="mt-3 text-muted-foreground">
            {t(notFound ? "centre.notFoundBody" : "centres.error")}
          </p>
          {!notFound && (
            <Button variant="outline" className="mt-6" onClick={retry}>
              <RotateCw aria-hidden="true" />
              {t("centres.retry")}
            </Button>
          )}
        </div>
      </section>
    );
  }

  const { centre, queue, slots } = state;
  const waiting = queue?.waiting_count ?? 0;
  const minutes = waitMinutes(waiting, centre.avg_service_min);
  const isDown = queue?.is_down ?? false;
  const level = queueLevel(minutes, isDown);
  const local = tashkentNow(now);
  const next = nextFreeSlot(slots, local);

  return (
    <section className="page-container py-10 sm:py-14">
      <BackLink />

      <header className="mt-6 flex flex-col gap-2">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{centre.name}</h1>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-4" aria-hidden="true" />
            {centre.address}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-4" aria-hidden="true" />
            {t("centre.hours", { hours: centre.opening_hours })}
          </span>
        </p>
      </header>

      {isDown && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-2xl bg-danger p-5 text-white shadow-soft"
        >
          <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">{t("centre.downTitle")}</p>
            <p className="mt-1 text-white/90">{t("centre.downBody")}</p>
          </div>
        </div>
      )}

      {/* Live panel */}
      <div className="relative mt-6 overflow-hidden rounded-3xl border border-border/70 bg-card shadow-lift">
        <div className={cn("h-1.5 w-full transition-colors duration-500", LEVEL_BAR[level])} />
        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <LiveBadge state={live} className="text-sm" />
            {queue && <StatusPill level={level} size="lg" />}
          </div>

          {queue ? (
            <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
              <div aria-live="polite" aria-atomic="true">
                <p className="text-8xl leading-none font-extrabold tracking-tighter text-heading sm:text-[10rem]">
                  <AnimatedValue value={waiting} />
                </p>
                <p className="mt-3 text-xl font-medium text-muted-foreground sm:text-2xl">
                  {t(waiting === 1 ? "queue.waitingOne" : "queue.waitingMany")}
                </p>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2 lg:w-[26rem] lg:grid-cols-1">
                <div className="rounded-2xl bg-muted/70 p-5">
                  <dt className="text-sm font-medium text-muted-foreground">
                    {t("queue.estimatedWait")}
                  </dt>
                  <dd className={cn("mt-1 text-3xl font-extrabold sm:text-4xl", LEVEL_TEXT[level])}>
                    {isDown ? "—" : <AnimatedValue value={minutes} display={formatWait(minutes, t)} />}
                  </dd>
                </div>
                <div className="rounded-2xl bg-muted/70 p-5">
                  <dt className="text-sm font-medium text-muted-foreground">{t("queue.nowServing")}</dt>
                  <dd className="mt-1 text-3xl font-extrabold text-heading sm:text-4xl">
                    #<AnimatedValue value={queue.serving_number} />
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <p className="mt-8 text-muted-foreground">—</p>
          )}

          <div className="mt-8 flex flex-col gap-2 border-t border-border/70 pt-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            {queue && (
              <p className="flex items-center gap-1.5">
                <Clock className="size-4 shrink-0" aria-hidden="true" />
                {formatUpdated(queue.updated_at, now, t)}
                {isStale(queue.updated_at, now) && (
                  <span className="text-warning"> · {t("updated.stale")}</span>
                )}
              </p>
            )}
            <p className="flex items-center gap-1.5">
              <Users className="size-4 shrink-0" aria-hidden="true" />
              {t("queue.pilotNote")}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Best time to go */}
        <div className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <Lightbulb className="size-5 text-orange" aria-hidden="true" />
            {t("centre.bestTime")}
          </h2>
          {queue && <p className="mt-3 text-lg text-ink">{t(ADVICE[level])}</p>}
          <div className="mt-5 rounded-2xl bg-muted/70 p-5">
            <p className="text-sm font-medium text-muted-foreground">{t("centre.nextSlot")}</p>
            {next ? (
              <>
                <p className="mt-1 text-2xl font-bold text-heading">
                  {formatDay(next.date, local.date, locale, t)}, {formatTime(next.start_time)}
                </p>
                <p className="mt-1 text-sm text-success">
                  {t("centre.placesFree", { n: next.capacity - next.booked_count, c: next.capacity })}
                </p>
              </>
            ) : (
              <p className="mt-1 text-ink">{t("centre.noSlots")}</p>
            )}
          </div>
        </div>

        {/* Booking: built in the next step */}
        <div className="flex flex-col rounded-3xl border-2 border-dashed border-border bg-card/50 p-6 sm:p-8">
          <h2 className="flex items-center gap-2 text-xl font-bold">
            <CalendarPlus className="size-5 text-orange" aria-hidden="true" />
            {t("centre.bookTitle")}
          </h2>
          <p className="mt-3 text-ink">{t("centre.bookBody")}</p>
          <p className="mt-auto flex items-center gap-2 pt-6 text-sm text-muted-foreground">
            <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
            {t("centre.bookSoon")}
          </p>
        </div>
      </div>
    </section>
  );
}

export function CentreLiveSkeleton() {
  return (
    <section className="page-container py-10 sm:py-14" aria-busy="true">
      <div className="h-5 w-28 animate-pulse rounded-md bg-muted" />
      <div className="mt-6 h-12 w-72 max-w-full animate-pulse rounded-lg bg-muted" />
      <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded-md bg-muted" />
      <div className="mt-6 h-[22rem] animate-pulse rounded-3xl bg-card shadow-soft" />
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="h-56 animate-pulse rounded-3xl bg-card shadow-soft" />
        <div className="h-56 animate-pulse rounded-3xl bg-card shadow-soft" />
      </div>
    </section>
  );
}
