// Pure counting for /admin/stats: no database access, so it can be tested
// with made-up rows. src/lib/stats.ts reads the rows and calls computeStats.
import { addDays, tashkentNow } from "@/lib/queue";
import { TEAM_DEVICE_EVENT } from "@/lib/track-events";

export const STATS_DAYS = 7;

export type Count = { total: number; last7: number };

export type DayStats = {
  /** Tashkent date, YYYY-MM-DD */
  date: string;
  visitors: number;
  pageViews: number;
  centreViews: number;
  bookings: number;
  preorders: number;
};

export type FeedbackItem = { id: string; rating: number; message: string; page: string | null; createdAt: string };

export type TractionStats = {
  generatedAt: string;
  /** Tashkent date of the first day in the last-7-days window */
  since: string;
  /** False until supabase/migrations/001_visitor_ids.sql has run */
  visitorIds: boolean;
  /** Counted events with no visitor id (sent before visitor ids existed) */
  eventsWithoutVisitor: number;
  teamDevices: number;
  firstEventAt: string | null;
  visitors: Count;
  pageViews: Count;
  centreViews: Count;
  bookings: Count;
  preorders: Count;
  feedback: Count & { average: number | null };
  days: DayStats[];
  latestFeedback: FeedbackItem[];
};

export type EventRow = { type: string; visitor_id?: string | null; created_at: string };
export type FeedbackRow = {
  id: string;
  rating: number;
  message: string | null;
  page: string | null;
  visitor_id?: string | null;
  created_at: string;
};

/** Tashkent (UTC+5, no DST) calendar date of a timestamp. */
function tashkentDate(timestamp: string) {
  return new Date(Date.parse(timestamp) + 5 * 3600_000).toISOString().slice(0, 10);
}

/**
 * Devices marked "This is me" are left out completely: every event and
 * feedback that carries their visitor id, also from before they were marked.
 * Bookings and pre-orders are counted from their events, so team tests and
 * on-stage demos don't count either. Rows must be sorted oldest first.
 */
export function computeStats(
  events: { rows: EventRow[]; visitorIds: boolean },
  feedback: { rows: FeedbackRow[] },
  now: number = Date.now(),
): TractionStats {
  const team = new Set<string>();
  for (const e of events.rows) if (e.type === TEAM_DEVICE_EVENT && e.visitor_id) team.add(e.visitor_id);
  const isTeam = (visitorId: string | null | undefined) => !!visitorId && team.has(visitorId);

  const today = tashkentNow(now).date;
  const since = addDays(today, -(STATS_DAYS - 1));
  const days = new Map<string, DayStats & { ids: Set<string> }>();
  for (let i = 0; i < STATS_DAYS; i++) {
    const date = addDays(since, i);
    days.set(date, { date, visitors: 0, pageViews: 0, centreViews: 0, bookings: 0, preorders: 0, ids: new Set() });
  }

  const count = (): Count => ({ total: 0, last7: 0 });
  const pageViews = count();
  const centreViews = count();
  const bookings = count();
  const preorders = count();
  const visitorsAll = new Set<string>();
  const visitors7 = new Set<string>();
  let eventsWithoutVisitor = 0;
  let firstEventAt: string | null = null;

  for (const e of events.rows) {
    if (e.type === TEAM_DEVICE_EVENT || isTeam(e.visitor_id)) continue;
    firstEventAt ??= e.created_at;
    const day = days.get(tashkentDate(e.created_at));
    if (e.visitor_id) {
      visitorsAll.add(e.visitor_id);
      if (day) {
        visitors7.add(e.visitor_id);
        day.ids.add(e.visitor_id);
      }
    } else {
      eventsWithoutVisitor++;
    }
    const bump = (c: Count, key: "pageViews" | "centreViews" | "bookings" | "preorders") => {
      c.total++;
      if (day) {
        c.last7++;
        day[key]++;
      }
    };
    if (e.type === "page_view") bump(pageViews, "pageViews");
    else if (e.type === "centre_view") bump(centreViews, "centreViews");
    else if (e.type === "booking_created") bump(bookings, "bookings");
    else if (e.type === "alert_preorder") bump(preorders, "preorders");
  }

  const realFeedback = feedback.rows.filter((f) => !isTeam(f.visitor_id));
  const sinceMs = Date.parse(`${since}T00:00:00+05:00`);
  const ratingSum = realFeedback.reduce((sum, f) => sum + f.rating, 0);

  return {
    generatedAt: new Date(now).toISOString(),
    since,
    visitorIds: events.visitorIds,
    eventsWithoutVisitor,
    teamDevices: team.size,
    firstEventAt,
    visitors: { total: visitorsAll.size, last7: visitors7.size },
    pageViews,
    centreViews,
    bookings,
    preorders,
    feedback: {
      total: realFeedback.length,
      last7: realFeedback.filter((f) => Date.parse(f.created_at) >= sinceMs).length,
      average: realFeedback.length ? Math.round((ratingSum / realFeedback.length) * 10) / 10 : null,
    },
    days: [...days.values()].map(({ ids, ...day }) => ({ ...day, visitors: ids.size })),
    latestFeedback: realFeedback
      .filter((f) => f.message?.trim())
      .slice(-8)
      .reverse()
      .map((f) => ({ id: f.id, rating: f.rating, message: f.message!.trim(), page: f.page, createdAt: f.created_at })),
  };
}
