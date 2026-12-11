// Types for the Supabase tables in supabase/schema.sql. Keep the two in sync.
// Postgres types arrive as JSON: uuid, date ("2026-12-12"), time ("09:30:00")
// and timestamptz (ISO string) are all strings.

export type Centre = {
  id: string;
  slug: string;
  name: string;
  district: string;
  address: string;
  opening_hours: string;
  avg_service_min: number;
  created_at: string;
};

export type QueueStatus = {
  centre_id: string;
  waiting_count: number;
  serving_number: number;
  is_down: boolean;
  updated_at: string;
};

export type Slot = {
  id: string;
  centre_id: string;
  date: string;
  start_time: string;
  capacity: number;
  booked_count: number;
};

export type Booking = {
  id: string;
  centre_id: string;
  slot_id: string;
  name: string;
  phone: string;
  /** Short booking code, e.g. "TRM-4K7Q" */
  code: string;
  created_at: string;
};

/** A "Go now" alert pre-order (5,000 UZS per visit, nothing charged in the MVP). */
export type AlertSignup = {
  id: string;
  centre_id: string;
  phone: string;
  threshold_minutes: number;
  created_at: string;
};

export type Feedback = {
  id: string;
  /** 1 to 5 */
  rating: number;
  message: string | null;
  page: string | null;
  /** Anonymous browser id (localStorage), null for older rows */
  visitor_id: string | null;
  created_at: string;
};

export type AppEvent = {
  id: string;
  type: string;
  centre_id: string | null;
  /** Anonymous browser id (localStorage), null for older rows */
  visitor_id: string | null;
  created_at: string;
};

// Insert shapes: columns with a database default are optional.
export type CentreInsert = Omit<Centre, "id" | "created_at" | "opening_hours" | "avg_service_min"> &
  Partial<Pick<Centre, "id" | "created_at" | "opening_hours" | "avg_service_min">>;
export type QueueStatusInsert = Pick<QueueStatus, "centre_id"> & Partial<Omit<QueueStatus, "centre_id">>;
export type SlotInsert = Pick<Slot, "centre_id" | "date" | "start_time"> &
  Partial<Pick<Slot, "id" | "capacity" | "booked_count">>;
export type BookingInsert = Omit<Booking, "id" | "created_at"> & Partial<Pick<Booking, "id" | "created_at">>;
export type AlertSignupInsert = Pick<AlertSignup, "centre_id" | "phone"> &
  Partial<Pick<AlertSignup, "id" | "threshold_minutes" | "created_at">>;
export type FeedbackInsert = Pick<Feedback, "rating"> &
  Partial<Pick<Feedback, "id" | "message" | "page" | "visitor_id" | "created_at">>;
export type AppEventInsert = Pick<AppEvent, "type"> & Partial<Pick<AppEvent, "id" | "centre_id" | "visitor_id" | "created_at">>;

/** Arguments of the book_slot() database function. */
export type BookSlotArgs = { slot_id: string; name: string; phone: string };

/** error.message values that book_slot() can raise. */
export type BookSlotError =
  | "INVALID_NAME"
  | "INVALID_PHONE"
  | "SLOT_NOT_FOUND"
  | "SLOT_FULL"
  | "SLOT_STARTED";

/** Centre joined with its live queue, as the centres list uses it. */
export type CentreWithQueue = Centre & { queue_status: QueueStatus | null };

/** Estimated wait in minutes = waiting_count x avg_service_min (see CLAUDE.md). */
export function estimatedWaitMinutes(centre: Pick<Centre, "avg_service_min">, queue: Pick<QueueStatus, "waiting_count">) {
  return queue.waiting_count * centre.avg_service_min;
}

type Table<Row, Insert, Relationships extends Relationship[] = []> = {
  Row: Row;
  Insert: Insert;
  Update: Partial<Row>;
  Relationships: Relationships;
};

type Relationship = {
  foreignKeyName: string;
  columns: string[];
  isOneToOne?: boolean;
  referencedRelation: string;
  referencedColumns: string[];
};

type CentreFk<Name extends string, OneToOne extends boolean = false> = {
  foreignKeyName: Name;
  columns: ["centre_id"];
  isOneToOne: OneToOne;
  referencedRelation: "centres";
  referencedColumns: ["id"];
};

/** Database shape for createClient<Database>(), so queries are typed. */
export type Database = {
  public: {
    Tables: {
      centres: Table<Centre, CentreInsert>;
      queue_status: Table<QueueStatus, QueueStatusInsert, [CentreFk<"queue_status_centre_id_fkey", true>]>;
      slots: Table<Slot, SlotInsert, [CentreFk<"slots_centre_id_fkey">]>;
      bookings: Table<
        Booking,
        BookingInsert,
        [
          CentreFk<"bookings_centre_id_fkey">,
          {
            foreignKeyName: "bookings_slot_id_fkey";
            columns: ["slot_id"];
            isOneToOne: false;
            referencedRelation: "slots";
            referencedColumns: ["id"];
          },
        ]
      >;
      alert_signups: Table<AlertSignup, AlertSignupInsert, [CentreFk<"alert_signups_centre_id_fkey">]>;
      feedback: Table<Feedback, FeedbackInsert>;
      events: Table<AppEvent, AppEventInsert, [CentreFk<"events_centre_id_fkey">]>;
    };
    Views: { [_ in never]: never };
    Functions: {
      book_slot: { Args: BookSlotArgs; Returns: Booking };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
