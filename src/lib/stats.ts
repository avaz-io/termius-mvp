import "server-only";
import { computeStats, type EventRow, type FeedbackRow, type TractionStats } from "@/lib/stats-compute";
import { isMissingColumnError } from "@/lib/supabase";
import { getSupabaseAdmin } from "@/lib/supabase-admin";

const PAGE = 1000; // the API returns at most 1,000 rows per request
const MAX_ROWS = 200_000;

async function fetchAll<T>(table: "events" | "feedback", columns: string): Promise<T[]> {
  const db = getSupabaseAdmin();
  const rows: T[] = [];
  for (let from = 0; from < MAX_ROWS; from += PAGE) {
    const { data, error } = await db
      .from(table)
      .select(columns)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data as T[]));
    if (data.length < PAGE) break;
  }
  return rows;
}

/** Reads with visitor_id, or without it on a database that doesn't have the column yet. */
async function fetchWithVisitor<T>(table: "events" | "feedback", columns: string) {
  try {
    return { rows: await fetchAll<T>(table, `${columns}, visitor_id`), visitorIds: true };
  } catch (error) {
    if (!isMissingColumnError(error as { code?: string })) throw error;
    return { rows: await fetchAll<T>(table, columns), visitorIds: false };
  }
}

/** Traction numbers for the pitch, from the events and feedback tables. */
export async function getTractionStats(): Promise<TractionStats> {
  const [events, feedback] = await Promise.all([
    fetchWithVisitor<EventRow>("events", "id, type, created_at"),
    fetchWithVisitor<FeedbackRow>("feedback", "id, rating, message, page, created_at"),
  ]);

  return computeStats(events, feedback);
}
