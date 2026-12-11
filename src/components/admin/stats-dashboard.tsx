"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  BellRing,
  CalendarCheck,
  ClipboardCopy,
  Eye,
  Info,
  Loader2,
  MapPin,
  MessageSquareHeart,
  RefreshCw,
  Star,
  TriangleAlert,
  Users,
} from "lucide-react";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import { ALERT_PRICE_UZS } from "@/lib/alerts";
import type { Locale, Translate, TKey } from "@/lib/i18n";
import { formatDateShort, formatWeekday } from "@/lib/queue";
import type { Count, DayStats, TractionStats } from "@/lib/stats-compute";
import { cn } from "@/lib/utils";

function formatCount(n: number, locale: Locale) {
  const text = n.toLocaleString("en-US");
  return locale === "uz" ? text.replace(/,/g, " ") : text;
}

function formatAverage(avg: number, locale: Locale) {
  const text = avg.toFixed(1);
  return locale === "uz" ? text.replace(".", ",") : text;
}

const tashkentTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Tashkent" }).format(
    new Date(iso),
  );

const tashkentDay = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "uz" ? "uz-Latn" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "Asia/Tashkent",
  }).format(new Date(iso));

/** Plain-text summary for the pitch slides. */
function buildSummary(stats: TractionStats, t: Translate, locale: Locale) {
  const n = (v: number) => formatCount(v, locale);
  const line = (label: TKey, c: Count) => t("summary.line", { label: t(label), total: n(c.total), last7: n(c.last7) });
  const lines = [
    t("summary.title", {
      date: new Intl.DateTimeFormat(locale === "uz" ? "uz-Latn" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Tashkent",
      }).format(new Date(stats.generatedAt)),
      time: tashkentTime(stats.generatedAt),
    }),
    "",
  ];
  if (stats.visitorIds) lines.push(`• ${line("stats.visitors", stats.visitors)}`);
  lines.push(
    `• ${line("stats.pageViews", stats.pageViews)}`,
    `• ${line("stats.centreViews", stats.centreViews)}`,
    `• ${line("stats.bookings", stats.bookings)}`,
    `• ${line("stats.preorders", stats.preorders)}, ${t("summary.revenue", { amount: n(stats.preorders.total * ALERT_PRICE_UZS) })}`,
    `• ${
      stats.feedback.average === null
        ? t("summary.noFeedback")
        : t("summary.feedback", { n: n(stats.feedback.total), avg: formatAverage(stats.feedback.average, locale) })
    }`,
    "",
    t("summary.footer"),
  );
  return lines.join("\n");
}

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers or no permission: the classic way.
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export function StatsDashboard({ stats }: { stats: TractionStats }) {
  const { t, locale } = useI18n();
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const n = (v: number) => formatCount(v, locale);
  const summary = buildSummary(stats, t, locale);

  async function onCopy() {
    if (await copyText(summary)) toast.success(t("stats.copied"), { description: t("stats.copiedBody") });
    else toast.error(t("stats.copyFailed"));
  }

  return (
    <section className="page-container py-8 sm:py-10">
      <Link
        href="/admin"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-heading"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t("stats.back")}
      </Link>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">{t("stats.title")}</h1>
          <p className="mt-1.5 text-muted-foreground">{t("stats.subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {t("stats.updated", { time: tashkentTime(stats.generatedAt) })}
          </span>
          <Button
            variant="outline"
            size="xl"
            disabled={refreshing}
            onClick={() => startRefresh(() => router.refresh())}
          >
            <RefreshCw className={cn(refreshing && "animate-spin")} aria-hidden="true" />
            {t("stats.refresh")}
          </Button>
          <Button variant="cta" size="xl" onClick={onCopy}>
            <ClipboardCopy aria-hidden="true" />
            {t("stats.copy")}
          </Button>
        </div>
      </div>

      {!stats.visitorIds && (
        <p className="mt-6 flex items-start gap-2.5 rounded-2xl border border-warning/30 bg-warning/10 px-4 py-3.5 text-sm font-medium text-ink">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          {t("stats.migration")}
        </p>
      )}

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          icon={Users}
          label={t("stats.visitors")}
          value={stats.visitorIds ? n(stats.visitors.total) : "—"}
          sub={stats.visitorIds ? t("stats.last7Value", { n: n(stats.visitors.last7) }) : t("stats.notTracked")}
        />
        <StatCard
          icon={Eye}
          label={t("stats.pageViews")}
          value={n(stats.pageViews.total)}
          sub={t("stats.last7Value", { n: n(stats.pageViews.last7) })}
        />
        <StatCard
          icon={MapPin}
          label={t("stats.centreViews")}
          value={n(stats.centreViews.total)}
          sub={t("stats.last7Value", { n: n(stats.centreViews.last7) })}
        />
        <StatCard
          icon={CalendarCheck}
          label={t("stats.bookings")}
          value={n(stats.bookings.total)}
          sub={t("stats.last7Value", { n: n(stats.bookings.last7) })}
        />
        <StatCard
          icon={BellRing}
          label={t("stats.preorders")}
          value={n(stats.preorders.total)}
          sub={t("stats.last7Value", { n: n(stats.preorders.last7) })}
          highlight
        >
          <div className="mt-4 border-t border-orange/20 pt-4">
            <p className="text-sm font-semibold text-muted-foreground">{t("stats.revenue")}</p>
            <p className="mt-1 text-2xl font-extrabold text-heading tabular-nums">
              {t("stats.revenueValue", { amount: n(stats.preorders.total * ALERT_PRICE_UZS) })}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{t("stats.revenueNote")}</p>
          </div>
        </StatCard>
        <StatCard
          icon={MessageSquareHeart}
          label={t("stats.feedback")}
          value={n(stats.feedback.total)}
          sub={t("stats.last7Value", { n: n(stats.feedback.last7) })}
        >
          <div className="mt-4 border-t border-border/70 pt-4">
            <p className="text-sm font-semibold text-muted-foreground">{t("stats.average")}</p>
            {stats.feedback.average === null ? (
              <p className="mt-1 text-lg font-semibold text-muted-foreground">{t("stats.noRatings")}</p>
            ) : (
              <p className="mt-1 flex items-center gap-2.5">
                <span className="text-2xl font-extrabold text-heading tabular-nums">
                  {t("stats.averageValue", { avg: formatAverage(stats.feedback.average, locale) })}
                </span>
                <Stars rating={stats.feedback.average} label={t("stats.stars", { n: formatAverage(stats.feedback.average, locale) })} />
              </p>
            )}
          </div>
        </StatCard>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <DailyChart days={stats.days} visitorIds={stats.visitorIds} />
        <LatestFeedback items={stats.latestFeedback} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <ul className="grid content-start gap-2 text-sm text-muted-foreground">
          {[
            t("stats.noteTeam", { n: n(stats.teamDevices) }),
            ...(stats.eventsWithoutVisitor > 0 && stats.visitorIds
              ? [t("stats.noteOld", { n: n(stats.eventsWithoutVisitor) })]
              : []),
            t("stats.noteRevenue"),
          ].map((note) => (
            <li key={note} className="flex items-start gap-2">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {note}
            </li>
          ))}
        </ul>
        <details className="group rounded-2xl border border-border/70 bg-card px-5 py-4 shadow-soft">
          <summary className="cursor-pointer text-sm font-semibold text-heading">{t("stats.preview")}</summary>
          <pre className="mt-3 overflow-x-auto font-sans text-sm leading-relaxed whitespace-pre-wrap text-ink">{summary}</pre>
        </details>
      </div>
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  highlight,
  children,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;
  label: string;
  value: string;
  sub: string;
  highlight?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-3xl border bg-card p-6 shadow-soft",
        highlight ? "border-orange/50 bg-linear-to-br from-orange/6 to-card" : "border-border/70",
      )}
    >
      <h2 className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
        <Icon className={cn("size-4", highlight ? "text-orange" : "text-muted-foreground")} aria-hidden="true" />
        {label}
      </h2>
      <p className="mt-3 text-5xl font-extrabold tracking-tight text-heading tabular-nums">{value}</p>
      <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
      {children}
    </section>
  );
}

/** Five stars; an average like 4.5 shows a half star (rounded to the nearest half). */
function Stars({ rating, label, className }: { rating: number; label: string; className?: string }) {
  const halves = Math.round(rating * 2);
  return (
    <span role="img" aria-label={label} className={cn("flex items-center gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = halves >= i * 2 ? "full" : halves === i * 2 - 1 ? "half" : "none";
        return (
          <span key={i} aria-hidden="true" className="relative size-4">
            <Star className="absolute inset-0 size-4 fill-transparent text-muted-foreground/40" />
            {fill !== "none" && (
              <span className={cn("absolute inset-0 overflow-hidden", fill === "half" && "w-1/2")}>
                <Star className="size-4 fill-orange text-orange" />
              </span>
            )}
          </span>
        );
      })}
    </span>
  );
}

type MetricKey = "visitors" | "pageViews" | "bookings" | "preorders";
const METRICS: { key: MetricKey; label: TKey }[] = [
  { key: "visitors", label: "stats.visitors" },
  { key: "pageViews", label: "stats.pageViews" },
  { key: "bookings", label: "stats.bookings" },
  { key: "preorders", label: "stats.preorders" },
];

/** Rounds up to a clean axis: 4 equal steps of 1, 2, 5, 10, 20, 25, 50… */
function niceScale(max: number) {
  const candidates = [1, 2, 2.5, 5];
  for (let magnitude = 1; ; magnitude *= 10) {
    for (const c of candidates) {
      const step = c * magnitude;
      if (Number.isInteger(step) && step * 4 >= max) return { step, top: step * 4 };
    }
  }
}

function DailyChart({ days, visitorIds }: { days: DayStats[]; visitorIds: boolean }) {
  const { t, locale } = useI18n();
  const metrics = visitorIds ? METRICS : METRICS.filter((m) => m.key !== "visitors");
  const [metric, setMetric] = useState<MetricKey>(metrics[0].key);
  const label = t(METRICS.find((m) => m.key === metric)!.label);
  const values = days.map((d) => d[metric]);
  const max = Math.max(...values);
  const { step, top } = niceScale(max);
  const ticks = [4, 3, 2, 1, 0].map((i) => i * step);
  const todayIndex = days.length - 1;
  const maxIndex = values.lastIndexOf(max);
  const n = (v: number) => formatCount(v, locale);
  const dayLabel = (d: DayStats, i: number) => (i === todayIndex ? t("stats.today") : formatWeekday(d.date, locale));

  return (
    <section aria-labelledby="chart-title" className="min-w-0 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="chart-title" className="text-lg font-bold text-heading">
            {t("stats.chartTitle")}: {label}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("stats.chartSubtitle")}</p>
        </div>
      </div>

      <div role="group" aria-label={t("stats.metric")} className="mt-5 flex flex-wrap gap-2">
        {metrics.map((m) => (
          <button
            key={m.key}
            type="button"
            aria-pressed={metric === m.key}
            onClick={() => setMetric(m.key)}
            className={cn(
              "h-10 rounded-full border px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
              metric === m.key
                ? "border-navy bg-navy text-white dark:border-white/20 dark:bg-white/12"
                : "border-border/70 text-muted-foreground hover:text-heading",
            )}
          >
            {t(m.label)}
          </button>
        ))}
      </div>

      <div className="mt-6 flex gap-3">
        {/* y-axis */}
        <div aria-hidden="true" className="relative h-56 w-8 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
          {ticks.map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2" style={{ top: `${(1 - v / top) * 100}%` }}>
              {n(v)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-56">
            {/* gridlines: hairline, recessive */}
            {ticks.map((v) => (
              <div
                key={v}
                aria-hidden="true"
                className={cn("absolute inset-x-0 h-px", v === 0 ? "bg-border" : "bg-border/60")}
                style={{ top: `${(1 - v / top) * 100}%` }}
              />
            ))}
            {max === 0 && (
              <p className="absolute inset-0 grid place-items-center text-sm font-medium text-muted-foreground">
                {t("stats.emptyChart")}
              </p>
            )}
            <ul className="absolute inset-0 flex">
              {days.map((d, i) => {
                const v = values[i];
                const height = (v / top) * 100;
                const labelled = v > 0 && (i === todayIndex || i === maxIndex);
                return (
                  <li
                    key={d.date}
                    tabIndex={0}
                    aria-label={`${formatWeekday(d.date, locale)} ${formatDateShort(d.date, locale)}: ${label} ${n(v)}`}
                    className="group relative flex h-full flex-1 cursor-default flex-col items-center justify-end rounded-lg outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {labelled && (
                      <span
                        aria-hidden="true"
                        className="absolute text-sm font-bold text-heading tabular-nums transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0"
                        style={{ bottom: `calc(${height}% + 6px)` }}
                      >
                        {n(v)}
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "block w-full max-w-6 rounded-t-[4px]",
                        i === todayIndex ? "bg-orange" : "bg-[#3A5BA0] dark:bg-[#7194D9]",
                      )}
                      style={{ height: `${height}%` }}
                    />
                    {/* tooltip */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute z-10 w-max max-w-40 rounded-lg border border-border/70 bg-popover px-2.5 py-1.5 text-xs text-popover-foreground opacity-0 shadow-lift transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                      style={{ bottom: `calc(${Math.min(height, 78)}% + 8px)` }}
                    >
                      <span className="block font-semibold text-heading">
                        {formatWeekday(d.date, locale)} {formatDateShort(d.date, locale)}
                      </span>
                      <span className="block text-muted-foreground">
                        {label}: <span className="font-semibold text-heading tabular-nums">{n(v)}</span>
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          {/* x-axis */}
          <div aria-hidden="true" className="mt-2 flex text-center text-xs text-muted-foreground">
            {days.map((d, i) => (
              <span key={d.date} className={cn("flex-1 leading-tight", i === todayIndex && "font-semibold text-heading")}>
                {dayLabel(d, i)}
                <span className="block">{Number(d.date.slice(8))}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <details className="mt-6">
        <summary className="cursor-pointer text-sm font-semibold text-heading">{t("stats.table")}</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th scope="col" className="py-2 pr-3 font-semibold">{t("stats.day")}</th>
                {visitorIds && <th scope="col" className="px-3 py-2 text-right font-semibold">{t("stats.visitors")}</th>}
                <th scope="col" className="px-3 py-2 text-right font-semibold">{t("stats.pageViews")}</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">{t("stats.centreViews")}</th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">{t("stats.bookings")}</th>
                <th scope="col" className="py-2 pl-3 text-right font-semibold">{t("stats.preorders")}</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d, i) => (
                <tr key={d.date} className="border-b border-border/60 last:border-0">
                  <th scope="row" className="py-2 pr-3 text-left font-medium whitespace-nowrap text-heading">
                    {dayLabel(d, i)}, {formatDateShort(d.date, locale)}
                  </th>
                  {visitorIds && <td className="px-3 py-2 text-right">{n(d.visitors)}</td>}
                  <td className="px-3 py-2 text-right">{n(d.pageViews)}</td>
                  <td className="px-3 py-2 text-right">{n(d.centreViews)}</td>
                  <td className="px-3 py-2 text-right">{n(d.bookings)}</td>
                  <td className="py-2 pl-3 text-right">{n(d.preorders)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function LatestFeedback({ items }: { items: TractionStats["latestFeedback"] }) {
  const { t, locale } = useI18n();
  return (
    <section aria-labelledby="latest-title" className="min-w-0 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8">
      <h2 id="latest-title" className="text-lg font-bold text-heading">
        {t("stats.latest")}
      </h2>
      {items.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-muted px-4 py-8 text-center text-sm text-muted-foreground">
          {t("stats.latestEmpty")}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border/70">
          {items.map((f) => (
            <li key={f.id} className="py-4 first:pt-2 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                <Stars rating={f.rating} label={t("stats.stars", { n: f.rating })} />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {tashkentDay(f.createdAt, locale)}, {tashkentTime(f.createdAt)}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed break-words whitespace-pre-line text-ink">{f.message}</p>
              {f.page && (
                <p className="mt-1.5 text-xs text-muted-foreground">{t("stats.onPage", { page: f.page })}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function StatsError() {
  const { t } = useI18n();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <section className="page-container py-16 text-center">
      <TriangleAlert className="mx-auto size-8 text-danger" aria-hidden="true" />
      <p className="mt-3 text-lg font-semibold text-heading">{t("stats.error")}</p>
      <Button className="mt-5" variant="outline" size="xl" disabled={pending} onClick={() => start(() => router.refresh())}>
        {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <RefreshCw aria-hidden="true" />}
        {t("stats.retry")}
      </Button>
    </section>
  );
}

export function StatsSkeleton() {
  return (
    <section className="page-container py-8 sm:py-10" aria-busy="true">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="mt-4 h-10 w-64 animate-pulse rounded-lg bg-muted" />
      <div className="mt-3 h-5 w-full max-w-md animate-pulse rounded bg-muted" />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-40 animate-pulse rounded-3xl bg-muted" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
      </div>
    </section>
  );
}
