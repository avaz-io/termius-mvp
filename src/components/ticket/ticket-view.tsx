"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { ArrowLeft, CalendarPlus, CircleCheck, Clock, MapPin, Radio } from "lucide-react";
import { GoNowCard } from "@/components/alerts/go-now-card";
import { AnimatedValue } from "@/components/animated-number";
import { useI18n } from "@/components/i18n-provider";
import { LiveBadge } from "@/components/live-badge";
import { LogoMark } from "@/components/logo";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { useCentre } from "@/hooks/use-centre";
import { useNow } from "@/hooks/use-now";
import {
  addMinutesToTime,
  formatDateLong,
  formatDay,
  formatTime,
  formatUpdated,
  formatWait,
  LEVEL_BG,
  LEVEL_TEXT,
  queueLevel,
  tashkentNow,
  waitMinutes,
} from "@/lib/queue";
import type { LiveState } from "@/lib/realtime";
import { track } from "@/lib/track";
import type { Ticket } from "@/lib/tickets";
import type { QueueStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function TicketView({ ticket, qrSvg, isNew }: { ticket: Ticket; qrSvg: string; isNew: boolean }) {
  const { t, locale } = useI18n();
  const { state, live } = useCentre(ticket.centre.slug);
  const queue = state.status === "ready" ? state.queue : null;
  const { centre } = ticket;
  const reported = useRef(false);

  // Straight after booking (?new=1): toast, count it once, then drop the flag
  // from the URL so a reload doesn't count it again.
  useEffect(() => {
    if (!isNew || reported.current) return;
    reported.current = true;
    const today = tashkentNow().date;
    toast.success(
      t("ticket.toast", { day: formatDay(ticket.date, today, locale, t), time: formatTime(ticket.time) }),
      { id: "booked", description: t("ticket.toastBody", { code: ticket.code }), duration: 8000 },
    );
    track("booking_created", centre.id);
    window.history.replaceState(null, "", `/ticket/${ticket.code}`);
  }, [isNew, ticket.code, ticket.date, ticket.time, centre.id, locale, t]);

  return (
    <section className="page-container py-10 sm:py-14">
      <Link
        href={`/centres/${centre.slug}`}
        className="inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-heading"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {centre.name}
      </Link>
      <h1 className="mt-6 text-4xl font-extrabold sm:text-5xl">{t("ticket.title")}</h1>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:items-start">
        <div>
          <TicketCard ticket={ticket} qrSvg={qrSvg} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Button asChild variant="outline" size="xl" className="h-14 rounded-2xl">
              <a href={`/ticket/${ticket.code}/calendar?lang=${locale}`} download={`termius-${ticket.code}.ics`}>
                <CalendarPlus aria-hidden="true" />
                {t("ticket.calendar")}
              </a>
            </Button>
            <Button asChild variant="outline" size="xl" className="h-14 rounded-2xl">
              <Link href={`/centres/${centre.slug}`}>
                <Radio aria-hidden="true" />
                {t("ticket.viewCentre")}
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6">
          <LivePanel centre={centre} queue={queue} live={live} loading={state.status === "loading"} />
          <GoNowCard centre={centre} queue={queue} />
        </div>
      </div>
    </section>
  );
}

function TicketCard({ ticket, qrSvg }: { ticket: Ticket; qrSvg: string }) {
  const { t, locale } = useI18n();
  const { centre } = ticket;
  const start = formatTime(ticket.time);

  return (
    <article aria-label={t("ticket.title")} className="relative overflow-hidden rounded-3xl shadow-lift">
      <div className="relative isolate overflow-hidden bg-navy p-7 text-white sm:p-8">
        <div aria-hidden="true" className="absolute -top-24 -right-20 -z-10 size-72 rounded-full bg-orange/30 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-28 -left-16 -z-10 size-72 rounded-full bg-[#2f4b8f]/50 blur-3xl" />

        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
            <LogoMark onDark className="size-7" />
            Termius
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-sm font-semibold text-[#8be3b0] ring-1 ring-white/15 ring-inset">
            <CircleCheck className="size-4" aria-hidden="true" />
            {t("ticket.confirmed")}
          </span>
        </div>

        <p className="mt-8 text-sm text-white/60">{t("ticket.centre")}</p>
        <p className="mt-1 text-2xl font-extrabold sm:text-3xl">{centre.name}</p>
        <p className="mt-1.5 flex items-center gap-1.5 text-white/75">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          {centre.address}
        </p>

        <dl className="mt-7 grid grid-cols-[1.2fr_1fr] gap-4">
          <div>
            <dt className="text-sm text-white/60">{t("ticket.date")}</dt>
            <dd className="mt-1 text-lg leading-snug font-bold first-letter:uppercase">
              {formatDateLong(ticket.date, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-white/60">{t("ticket.time")}</dt>
            <dd className="mt-1 text-3xl leading-none font-extrabold tabular-nums">
              {start}
              <span className="block pt-1 text-base font-semibold text-white/60">
                –{addMinutesToTime(ticket.time, 30)}
              </span>
            </dd>
          </div>
        </dl>
      </div>

      {/* Tear-off line: two notches in the page colour and a dashed rule */}
      <div aria-hidden="true" className="relative z-10 h-0">
        <span className="absolute -top-4 -left-4 size-8 rounded-full bg-surface" />
        <span className="absolute -top-4 -right-4 size-8 rounded-full bg-surface" />
        <span className="absolute top-0 right-7 left-7 border-t-2 border-dashed border-border" />
      </div>

      <div className="flex items-center justify-between gap-5 bg-card p-7 sm:p-8">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{t("ticket.code")}</p>
          <p className="mt-1 font-mono text-3xl font-extrabold tracking-wider text-heading sm:text-4xl">
            {ticket.code}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">{t("ticket.showCode")}</p>
        </div>
        <div
          role="img"
          aria-label={t("ticket.qr", { code: ticket.code })}
          className="size-28 shrink-0 rounded-2xl bg-white p-2.5 ring-1 ring-border sm:size-32 [&>svg]:size-full"
          // Generated on the server by the qrcode library from a validated booking code.
          dangerouslySetInnerHTML={{ __html: qrSvg }}
        />
      </div>
    </article>
  );
}

function LivePanel({
  centre,
  queue,
  live,
  loading,
}: {
  centre: Ticket["centre"];
  queue: QueueStatus | null;
  live: LiveState;
  loading: boolean;
}) {
  const { t } = useI18n();
  const now = useNow();
  const waiting = queue?.waiting_count ?? 0;
  const minutes = waitMinutes(waiting, centre.avg_service_min);
  const level = queueLevel(minutes, queue?.is_down ?? false);

  return (
    <section aria-labelledby="ticket-live" className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft">
      <div className={cn("h-1.5 transition-colors duration-500", queue ? LEVEL_BG[level] : "bg-muted")} />
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="ticket-live" className="text-xl font-bold">
            {t("ticket.liveTitle")}
          </h2>
          <LiveBadge state={live} />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{t("ticket.liveHint")}</p>

        {queue ? (
          <>
            <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
              <div aria-live="polite" aria-atomic="true" className="flex items-end gap-3">
                <p className="text-6xl leading-none font-extrabold tracking-tight text-heading">
                  <AnimatedValue value={waiting} />
                </p>
                <p className="pb-1 font-medium text-muted-foreground">
                  {t(waiting === 1 ? "queue.waitingOne" : "queue.waitingMany")}
                </p>
              </div>
              <StatusPill level={level} size="lg" />
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-muted/70 p-4">
                <dt className="text-sm font-medium text-muted-foreground">{t("queue.estimatedWait")}</dt>
                <dd className={cn("mt-1 text-2xl leading-tight font-bold", LEVEL_TEXT[level])}>
                  {queue.is_down ? "—" : formatWait(minutes, t)}
                </dd>
              </div>
              <div className="rounded-2xl bg-muted/70 p-4">
                <dt className="text-sm font-medium text-muted-foreground">{t("queue.nowServing")}</dt>
                <dd className="mt-1 text-2xl leading-tight font-bold text-heading tabular-nums">
                  #{queue.serving_number}
                </dd>
              </div>
            </dl>
            <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock className="size-4" aria-hidden="true" />
              {formatUpdated(queue.updated_at, now, t)} · {t("queue.pilotNote")}
            </p>
          </>
        ) : loading ? (
          <div className="mt-5 h-40 animate-pulse rounded-2xl bg-muted" aria-hidden="true" />
        ) : (
          <p className="mt-5 text-muted-foreground">—</p>
        )}
      </div>
    </section>
  );
}

export function TicketNotFound() {
  const { t } = useI18n();
  return (
    <section className="page-container py-16 sm:py-24">
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-3xl font-extrabold">{t("ticket.notFoundTitle")}</h1>
        <p className="mt-3 text-muted-foreground">{t("ticket.notFoundBody")}</p>
        <Button asChild variant="outline" size="xl" className="mt-8">
          <Link href="/centres">
            <ArrowLeft aria-hidden="true" />
            {t("centre.back")}
          </Link>
        </Button>
      </div>
    </section>
  );
}

export function TicketSkeleton() {
  return (
    <section className="page-container py-10 sm:py-14" aria-busy="true">
      <div className="h-5 w-32 animate-pulse rounded-md bg-muted" />
      <div className="mt-6 h-12 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)]">
        <div className="h-[30rem] animate-pulse rounded-3xl bg-card shadow-soft" />
        <div className="h-80 animate-pulse rounded-3xl bg-card shadow-soft" />
      </div>
    </section>
  );
}
