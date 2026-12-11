// Queue maths and formatting shared by the centres list and the centre page.
import type { Locale, TKey, Translate } from "@/lib/i18n";
import type { QueueStatus, Slot } from "@/lib/types";

/** green < 15 min, amber 15–45 min, red 45+ min or system down (CLAUDE.md) */
export type QueueLevel = "short" | "medium" | "long" | "down";

export function waitMinutes(waitingCount: number, avgServiceMin: number) {
  return Math.max(0, waitingCount) * avgServiceMin;
}

export function queueLevel(minutes: number, isDown: boolean): QueueLevel {
  if (isDown) return "down";
  if (minutes < 15) return "short";
  if (minutes < 45) return "medium";
  return "long";
}

export const LEVEL_LABEL: Record<QueueLevel, TKey> = {
  short: "status.short",
  medium: "status.medium",
  long: "status.long",
  down: "status.down",
};

export const LEVEL_TEXT: Record<QueueLevel, string> = {
  short: "text-success",
  medium: "text-warning",
  long: "text-danger",
  down: "text-danger",
};

/** "~35 min", "~1 h", "~1 h 10 min" */
/** Solid background in the status colour (status bars and dots). */
export const LEVEL_BG: Record<QueueLevel, string> = {
  short: "bg-success",
  medium: "bg-warning",
  long: "bg-danger",
  down: "bg-danger",
};

export function formatWait(minutes: number, t: Translate) {
  if (minutes <= 0) return t("wait.none");
  if (minutes < 60) return t("wait.min", { m: minutes });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? t("wait.h", { h }) : t("wait.hmin", { h, m });
}

export function minutesSince(iso: string, now: number) {
  return Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
}

/** "Updated just now", "Updated 3 min ago", "Updated 2 h ago" */
export function formatUpdated(iso: string, now: number, t: Translate) {
  const min = minutesSince(iso, now);
  if (min < 1) return t("updated.now");
  if (min < 60) return t("updated.min", { n: min });
  const h = Math.floor(min / 60);
  if (h < 24) return t("updated.h", { n: h });
  return t("updated.d", { n: Math.floor(h / 24) });
}

/** Staff data older than an hour is shown with a "may be out of date" hint. */
export function isStale(iso: string, now: number) {
  return minutesSince(iso, now) >= 60;
}

/** Keep whichever queue row is newer (realtime and polling can arrive out of order). */
export function newerQueue(a: QueueStatus | null, b: QueueStatus | null) {
  if (!a) return b;
  if (!b) return a;
  return Date.parse(b.updated_at) >= Date.parse(a.updated_at) ? b : a;
}

// ---- Tashkent time (slots are stored in Tashkent local time) ----------------

const TZ = "Asia/Tashkent";
const tashkentFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export type LocalNow = { date: string; time: string };

/** Current Tashkent date "YYYY-MM-DD" and time "HH:MM:SS". */
export function tashkentNow(at: number = Date.now()): LocalNow {
  const parts = tashkentFormat.formatToParts(at);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "00";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    time: `${get("hour")}:${get("minute")}:${get("second")}`,
  };
}

export function addDays(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function isUpcoming(slot: Pick<Slot, "date" | "start_time">, now: LocalNow) {
  return slot.date > now.date || (slot.date === now.date && slot.start_time > now.time);
}

export function compareSlots(a: Pick<Slot, "date" | "start_time">, b: Pick<Slot, "date" | "start_time">) {
  return a.date === b.date ? a.start_time.localeCompare(b.start_time) : a.date.localeCompare(b.date);
}

export function nextFreeSlot(slots: Slot[], now: LocalNow): Slot | null {
  return (
    slots
      .filter((s) => s.booked_count < s.capacity && isUpcoming(s, now))
      .sort(compareSlots)[0] ?? null
  );
}

/** "09:30:00" -> "09:30" */
export function formatTime(time: string) {
  return time.slice(0, 5);
}

/** "Today", "Tomorrow" or "Mon 15 Dec" */
export function formatDay(date: string, today: string, locale: Locale, t: Translate) {
  if (date === today) return t("day.today");
  if (date === addDays(today, 1)) return t("day.tomorrow");
  return new Intl.DateTimeFormat(locale === "uz" ? "uz-Latn" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

const intlLocale = (locale: Locale) => (locale === "uz" ? "uz-Latn" : "en-GB");
const atUtcMidnight = (date: string) => new Date(`${date}T00:00:00Z`);

/** "Sat" */
export function formatWeekday(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), { weekday: "short", timeZone: "UTC" }).format(atUtcMidnight(date));
}

/** "12 Dec" */
export function formatDateShort(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", timeZone: "UTC" }).format(
    atUtcMidnight(date),
  );
}

/** "Saturday, 12 December" */
export function formatDateLong(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(atUtcMidnight(date));
}

/** "09:30:00" + 30 -> "10:00" */
export function addMinutesToTime(time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + minutes;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** Loose search: case, accents and the different apostrophes in "Ulug'bek" don't matter. */
export function normalizeSearch(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['`ʻʼ‘’]/g, "")
    .trim();
}
