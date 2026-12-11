"use server";

import { FEEDBACK_MAX_LENGTH, feedbackPage } from "@/lib/feedback";
import { getSupabase, isMissingColumnError } from "@/lib/supabase";
import { isUuid } from "@/lib/visitor";

export type FeedbackState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; error: "rating" | "failed" };

/** Saves a 1–5 star rating with an optional message from the floating Feedback button. */
export async function sendFeedback(_prev: FeedbackState, formData: FormData): Promise<FeedbackState> {
  const rating = Number(formData.get("rating"));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { status: "error", error: "rating" };

  const message = String(formData.get("message") ?? "")
    .trim()
    .slice(0, FEEDBACK_MAX_LENGTH);
  const page = feedbackPage(String(formData.get("page") ?? ""));
  const visitorId = formData.get("visitor_id");

  try {
    const db = getSupabase();
    const row = { rating, message: message || null, page };
    if (isUuid(visitorId)) {
      const { error } = await db.from("feedback").insert({ ...row, visitor_id: visitorId });
      if (!error) return { status: "ok" };
      // Database without migration 001: keep the feedback, drop the id.
      if (!isMissingColumnError(error)) throw error;
    }
    const { error } = await db.from("feedback").insert(row);
    if (error) throw error;
    return { status: "ok" };
  } catch (error) {
    console.error("[feedback] insert failed", error);
    return { status: "error", error: "failed" };
  }
}
