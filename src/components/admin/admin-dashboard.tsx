"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  BarChart3,
  CalendarCheck,
  CalendarX2,
  Clock,
  ExternalLink,
  Loader2,
  LogOut,
  Megaphone,
  RotateCw,
  TriangleAlert,
  UserPlus,
} from "lucide-react";
import {
  changeQueue,
  getBookings,
  logout,
  setSystemDown,
  setWaitingCount,
  type BookingsDay,
  type BookingsResult,
  type QueueOp,
  type QueueResult,
} from "@/app/admin/actions";
import { AnimatedValue } from "@/components/animated-number";
import { useI18n } from "@/components/i18n-provider";
import { LiveBadge } from "@/components/live-badge";
import { StatusPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useCentres } from "@/hooks/use-centres";
import { useNow } from "@/hooks/use-now";
import { useTrackingOptOut } from "@/hooks/use-tracking-opt-out";
import { subscribeToChanges } from "@/lib/realtime";
import type { TKey } from "@/lib/i18n";
import {
  formatTime,
  formatUpdated,
  formatWait,
  LEVEL_BG,
  LEVEL_TEXT,
  queueLevel,
  waitMinutes,
} from "@/lib/queue";
import type { CentreWithQueue, QueueStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type QueueError = Extract<QueueResult, { ok: false }>["error"];

const ERROR_KEY: Record<QueueError, TKey> = {
  empty: "admin.error.empty",
  invalid: "admin.error.invalid",
  busy: "admin.error.busy",
  failed: "admin.error.failed",
};

// One toast slot for queue updates, so quick taps replace it instead of stacking.
const TOAST_ID = "admin-queue";
const MAX_WAITING = 999;
const BOOKINGS_POLL_MS = 30_000;

type Run = (action: () => Promise<QueueResult>, message: (queue: QueueStatus) => string) => Promise<void>;

/** The staff tablet screen: pick a centre, update its live queue, see today's bookings. */
export function AdminDashboard({
  initialCentres,
  initialSlug,
}: {
  initialCentres: CentreWithQueue[] | null;
  initialSlug: string | null;
}) {
  const { t } = useI18n();
  const { centres, error, live, retry, applyQueue } = useCentres(initialCentres);
  const [slug, setSlug] = useState(initialSlug);
  const [saving, setSaving] = useState(0);

  if (!centres) {
    if (!error) return <AdminDashboardSkeleton />;
    return (
      <section className="page-container py-16 text-center">
        <p className="text-lg font-semibold text-heading">{t("admin.loadError")}</p>
        <Button variant="outline" size="xl" className="mt-6" onClick={retry}>
          <RotateCw aria-hidden="true" />
          {t("centres.retry")}
        </Button>
      </section>
    );
  }

  const centre = centres.find((c) => c.slug === slug) ?? centres[0];
  if (!centre) {
    return (
      <section className="page-container py-16 text-center">
        <p className="text-lg font-semibold text-heading">{t("admin.loadError")}</p>
      </section>
    );
  }

  function select(next: string) {
    setSlug(next);
    // Keep the choice in the URL, so a tablet can be bookmarked to its centre.
    window.history.replaceState(null, "", `/admin?centre=${encodeURIComponent(next)}`);
  }

  // Next.js sends server actions one at a time, in order, so quick taps queue
  // up and every one of them counts.
  const run: Run = (action, message) => {
    const name = centre.name;
    setSaving((n) => n + 1);
    return action()
      .then(
        (result) => {
          // No result: the session ended and Next.js is redirecting to the passcode form.
          if (!result) return;
          if (result.ok) {
            applyQueue(result.queue);
            toast.success(message(result.queue), { id: TOAST_ID, description: name });
          } else {
            toast.error(t(ERROR_KEY[result.error]), { id: TOAST_ID, description: name });
          }
        },
        () => {
          toast.error(t("admin.error.failed"), { id: TOAST_ID, description: name });
        },
      )
      .finally(() => setSaving((n) => n - 1));
  };

  return (
    <section className="page-container py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <LiveBadge state={live} className="text-sm" />
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
            {t("admin.title")}
          </h1>
          <p className="mt-1.5 text-muted-foreground">{t("admin.subtitle")}</p>
        </div>
        <div className="flex items-center gap-3">
          <span aria-live="polite" className="flex items-center gap-1.5 text-sm text-muted-foreground">
            {saving > 0 && (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                {t("admin.saving")}
              </>
            )}
          </span>
          <Button asChild variant="outline" size="xl">
            <Link href="/admin/stats">
              <BarChart3 aria-hidden="true" />
              {t("admin.stats")}
            </Link>
          </Button>
          <form action={logout}>
            <Button type="submit" variant="outline" size="xl">
              <LogOut aria-hidden="true" />
              {t("admin.logout")}
            </Button>
          </form>
        </div>
      </div>

      <div role="group" aria-label={t("admin.centre")} className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {centres.map((c) => (
          <CentreTab key={c.id} centre={c} selected={c.id === centre.id} onSelect={() => select(c.slug)} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SummaryCard centre={centre} />
        <ControlsCard key={centre.id} centre={centre} run={run} />
        <BookingsCard centreId={centre.id} />
        <DeviceCard />
      </div>
    </section>
  );
}

function levelOf(centre: CentreWithQueue) {
  const queue = centre.queue_status;
  const minutes = queue ? waitMinutes(queue.waiting_count, centre.avg_service_min) : 0;
  return { queue, minutes, level: queueLevel(minutes, queue?.is_down ?? false) };
}

function CentreTab({
  centre,
  selected,
  onSelect,
}: {
  centre: CentreWithQueue;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useI18n();
  const { queue, level } = levelOf(centre);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-18 flex-col items-start justify-center rounded-2xl border bg-card px-4 py-3 text-left shadow-soft transition-[border-color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        selected ? "border-orange ring-2 ring-orange/30" : "border-border/70 hover:border-heading/30",
      )}
    >
      <span className="font-bold text-heading">{centre.name}</span>
      <span className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
        {queue && <span aria-hidden="true" className={cn("size-2 rounded-full", LEVEL_BG[level])} />}
        {!queue ? "—" : queue.is_down ? t("status.down") : t("admin.waitingShort", { n: queue.waiting_count })}
      </span>
    </button>
  );
}

function SummaryCard({ centre }: { centre: CentreWithQueue }) {
  const { t } = useI18n();
  const now = useNow();
  const { queue, minutes, level } = levelOf(centre);

  return (
    <section
      aria-labelledby="summary-title"
      className="overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft"
    >
      <div className={cn("h-1.5 transition-colors duration-500", LEVEL_BG[level])} />
      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="summary-title" className="text-lg font-bold text-heading">
            {centre.name}
          </h2>
          {queue && <StatusPill level={level} size="lg" />}
        </div>

        {queue ? (
          <>
            <div aria-live="polite" aria-atomic="true" className="mt-5 flex items-end gap-3">
              <p className="text-7xl leading-none font-extrabold tracking-tight text-heading sm:text-8xl">
                <AnimatedValue value={queue.waiting_count} />
              </p>
              <p className="pb-2 text-lg font-medium text-muted-foreground">
                {t(queue.waiting_count === 1 ? "queue.waitingOne" : "queue.waitingMany")}
              </p>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3">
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

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-5">
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="size-4" aria-hidden="true" />
                {formatUpdated(queue.updated_at, now, t)}
              </p>
              <Button asChild variant="outline" size="lg" className="h-11 rounded-xl">
                <Link href={`/centres/${centre.slug}`} target="_blank" rel="noopener">
                  <ExternalLink aria-hidden="true" />
                  {t("admin.openPublic")}
                </Link>
              </Button>
            </div>
          </>
        ) : (
          <p className="mt-6 text-muted-foreground">{t("admin.noQueue")}</p>
        )}
      </div>
    </section>
  );
}

const MID_BUTTON =
  "h-16 rounded-2xl text-lg font-bold whitespace-normal leading-tight motion-safe:hover:translate-y-0";
const BIG_BUTTON =
  "h-24 flex-col gap-1.5 rounded-2xl px-3 text-xl font-bold whitespace-normal leading-tight motion-safe:hover:translate-y-0 sm:flex-row sm:gap-2.5 [&_svg:not([class*='size-'])]:size-6";

function ControlsCard({ centre, run }: { centre: CentreWithQueue; run: Run }) {
  const { t } = useI18n();
  const queue = centre.queue_status;
  const [resetArmed, setResetArmed] = useState(false);
  const [draft, setDraft] = useState("");
  const [pendingDown, setPendingDown] = useState<boolean | null>(null);

  // "Reset to 0" needs a second tap within 3 seconds.
  useEffect(() => {
    if (!resetArmed) return;
    const id = window.setTimeout(() => setResetArmed(false), 3000);
    return () => window.clearTimeout(id);
  }, [resetArmed]);

  const waitingMessage = (q: QueueStatus) => t("admin.toast.waiting", { n: q.waiting_count });
  const op = (kind: QueueOp, message: (q: QueueStatus) => string) =>
    run(() => changeQueue(centre.id, kind), message);

  function onReset() {
    if (!resetArmed) return setResetArmed(true);
    setResetArmed(false);
    op("reset", waitingMessage);
  }

  function onSet(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(draft);
    if (draft.trim() === "" || !Number.isInteger(value) || value < 0 || value > MAX_WAITING) {
      toast.error(t("admin.error.invalid"), { id: TOAST_ID });
      return;
    }
    setDraft("");
    run(() => setWaitingCount(centre.id, value), waitingMessage);
  }

  function onDownChange(isDown: boolean) {
    setPendingDown(isDown);
    run(
      () => setSystemDown(centre.id, isDown),
      (q) => t(q.is_down ? "admin.toast.down" : "admin.toast.up"),
    ).finally(() => setPendingDown(null));
  }

  const isDown = pendingDown ?? queue?.is_down ?? false;

  return (
    <section
      aria-labelledby="controls-title"
      className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8"
    >
      <h2 id="controls-title" className="text-lg font-bold text-heading">
        {t("admin.controls")}
      </h2>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          className={BIG_BUTTON}
          onClick={() => op("arrived", (q) => t("admin.toast.arrived", { n: q.waiting_count }))}
        >
          <UserPlus aria-hidden="true" />
          {t("admin.arrived")}
        </Button>
        <Button
          variant="cta"
          className={BIG_BUTTON}
          onClick={() =>
            op("next", (q) => t("admin.toast.next", { s: q.serving_number, n: q.waiting_count }))
          }
        >
          <Megaphone aria-hidden="true" />
          {t("admin.callNext")}
        </Button>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        <Button variant="outline" className={MID_BUTTON} onClick={() => op("plus5", waitingMessage)}>
          {t("admin.plus5")}
        </Button>
        <Button variant="outline" className={MID_BUTTON} onClick={() => op("minus5", waitingMessage)}>
          {t("admin.minus5")}
        </Button>
        <Button
          variant="outline"
          className={cn(
            MID_BUTTON,
            "text-base",
            resetArmed && "border-danger bg-danger text-white hover:bg-danger/90 hover:text-white dark:bg-danger",
          )}
          onClick={onReset}
        >
          {t(resetArmed ? "admin.resetConfirm" : "admin.reset")}
        </Button>
      </div>

      {/* noValidate: our own translated message instead of the browser's bubble */}
      <form onSubmit={onSet} noValidate className="mt-6">
        <Label htmlFor="set-waiting" className="font-semibold text-heading">
          {t("admin.setLabel")}
        </Label>
        <div className="mt-2 flex gap-3">
          <Input
            id="set-waiting"
            type="number"
            inputMode="numeric"
            min={0}
            max={MAX_WAITING}
            step={1}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={queue ? String(queue.waiting_count) : "0"}
            className="h-14 rounded-xl px-4 text-2xl font-bold tabular-nums md:text-2xl"
          />
          <Button type="submit" size="xl" className="h-14 rounded-xl px-8 text-lg">
            {t("admin.set")}
          </Button>
        </div>
      </form>

      <div
        className={cn(
          "mt-6 flex items-center justify-between gap-4 rounded-2xl border p-4 transition-colors",
          isDown ? "border-danger/40 bg-danger/8" : "border-border/70",
        )}
      >
        <div>
          <Label htmlFor="system-down" className="text-base font-semibold text-heading">
            <TriangleAlert className="size-5 text-danger" aria-hidden="true" />
            {t("admin.down")}
          </Label>
          <p className="mt-1.5 text-sm text-muted-foreground">{t("admin.downHint")}</p>
        </div>
        <Switch
          id="system-down"
          size="lg"
          checked={isDown}
          onCheckedChange={onDownChange}
          className="data-[state=checked]:bg-danger"
        />
      </div>
    </section>
  );
}

function BookingsCard({ centreId }: { centreId: string }) {
  const { t } = useI18n();
  const [day, setDay] = useState<BookingsDay>("today");
  const [reload, setReload] = useState(0);
  const [state, setState] = useState<{
    key: string;
    reload: number;
    result: BookingsResult;
  } | null>(null);
  const key = `${centreId}:${day}`;

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      getBookings(centreId, day).then(
        (result) => {
          if (!cancelled && result) setState({ key, reload, result });
        },
        () => {
          if (!cancelled) setState({ key, reload, result: { ok: false } });
        },
      );
    };
    load();
    const id = window.setInterval(load, BOOKINGS_POLL_MS);
    // A new booking takes a place in a slot: that slot change arrives over
    // Realtime, so the list refreshes within a second or two.
    let debounce: number | undefined;
    const unsubscribe = subscribeToChanges(
      `admin-bookings-${centreId}`,
      [
        {
          table: "slots",
          filter: `centre_id=eq.${centreId}`,
          onChange: () => {
            window.clearTimeout(debounce);
            debounce = window.setTimeout(load, 400);
          },
        },
      ],
      () => {},
    );
    return () => {
      cancelled = true;
      window.clearInterval(id);
      window.clearTimeout(debounce);
      unsubscribe();
    };
  }, [centreId, day, key, reload]);

  // Keep showing this list while a refresh is in flight.
  const result = state?.key === key ? state.result : null;
  const loading = !state || state.key !== key || state.reload !== reload;

  return (
    <section
      aria-labelledby="bookings-title"
      className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="bookings-title" className="flex items-center gap-2 text-lg font-bold text-heading">
          <CalendarCheck className="size-5 text-orange" aria-hidden="true" />
          {t("admin.bookings")}
          {result?.ok && result.bookings.length > 0 && (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-sm font-semibold text-muted-foreground">
              {t("admin.bookingsCount", { n: result.bookings.length })}
            </span>
          )}
        </h2>
        <Button
          variant="ghost"
          size="icon-lg"
          className="size-11 rounded-xl"
          aria-label={t("admin.refresh")}
          onClick={() => setReload((n) => n + 1)}
        >
          <RotateCw className={cn("size-5", loading && "animate-spin")} aria-hidden="true" />
        </Button>
      </div>

      <div role="group" aria-label={t("admin.bookings")} className="mt-4 inline-flex rounded-xl bg-muted p-1">
        {(["today", "tomorrow"] as const).map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={day === d}
            onClick={() => setDay(d)}
            className={cn(
              "h-10 rounded-lg px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              day === d ? "bg-card text-heading shadow-xs" : "text-muted-foreground hover:text-heading",
            )}
          >
            {t(d === "today" ? "day.today" : "day.tomorrow")}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {!result ? (
          <div className="space-y-2" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : !result.ok ? (
          <p className="rounded-xl bg-danger/8 p-4 text-sm font-medium text-danger">{t("admin.bookingsError")}</p>
        ) : result.bookings.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border px-4 py-8 text-center">
            <CalendarX2 className="size-8 text-muted-foreground/70" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-muted-foreground">{t("admin.bookingsEmpty")}</p>
          </div>
        ) : (
          <ul className="divide-y divide-border/70 overflow-hidden rounded-2xl border border-border/70">
            {result.bookings.map((booking) => (
              <li key={booking.id} className="flex items-center gap-4 px-4 py-3">
                <span className="w-14 shrink-0 text-lg font-bold text-heading tabular-nums">
                  {formatTime(booking.time)}
                </span>
                <span className="min-w-0 flex-1 truncate font-medium text-heading">{booking.name}</span>
                <span className="shrink-0 rounded-lg bg-muted px-2.5 py-1 font-mono text-sm font-semibold text-heading">
                  {booking.code}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function DeviceCard() {
  const { t } = useI18n();
  const [optedOut, setOptedOut] = useTrackingOptOut();
  return (
    <section
      aria-labelledby="device-title"
      className="self-start rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8"
    >
      <h2 id="device-title" className="text-lg font-bold text-heading">
        {t("admin.device")}
      </h2>
      <div className="mt-4 flex items-center justify-between gap-4">
        <div>
          <Label htmlFor="this-is-me" className="text-base leading-snug font-semibold text-heading">
            {t("admin.thisIsMe")}
          </Label>
          <p className="mt-1.5 text-sm text-muted-foreground">{t("admin.thisIsMeHint")}</p>
        </div>
        <Switch id="this-is-me" size="lg" checked={optedOut} onCheckedChange={setOptedOut} />
      </div>
    </section>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <section className="page-container py-8 sm:py-10" aria-busy="true">
      <div className="h-4 w-16 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="mt-3 h-5 w-full max-w-md animate-pulse rounded bg-muted" />
      <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-18 animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
      </div>
    </section>
  );
}
