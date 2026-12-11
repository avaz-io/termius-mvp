"use client";

import { startTransition, useActionState, useState } from "react";
import { CalendarCheck, Loader2, TriangleAlert } from "lucide-react";
import { bookSlot, type BookError, type BookState } from "@/app/centres/actions";
import { useI18n } from "@/components/i18n-provider";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TKey } from "@/lib/i18n";
import { normalizeUzPhone } from "@/lib/phone";
import {
  addDays,
  compareSlots,
  formatDateShort,
  formatDay,
  formatTime,
  formatWeekday,
  isUpcoming,
  tashkentNow,
} from "@/lib/queue";
import type { Centre, Slot } from "@/lib/types";
import { cn } from "@/lib/utils";

const DAYS = 7; // today + the next 6 days

const ERROR_KEY: Record<BookError, TKey> = {
  name: "book.error.name",
  phone: "book.error.phone",
  full: "book.error.full",
  started: "book.error.started",
  not_found: "book.error.not_found",
  failed: "book.error.failed",
};

type SlotState = "open" | "full" | "past";

function slotState(slot: Slot, local: ReturnType<typeof tashkentNow>): SlotState {
  if (!isUpcoming(slot, local)) return "past";
  return slot.booked_count >= slot.capacity ? "full" : "open";
}

/** Day tabs + a grid of 30-minute slots. Picking a free slot opens the booking form. */
export function BookingSection({ centre, slots, now }: { centre: Centre; slots: Slot[]; now: number }) {
  const { t, locale } = useI18n();
  const local = tashkentNow(now);
  const days = Array.from({ length: DAYS }, (_, i) => addDays(local.date, i));

  const byDay = days.map((date) => {
    const daySlots = slots.filter((s) => s.date === date).sort(compareSlots);
    const free = daySlots.filter((s) => slotState(s, local) === "open").length;
    const over = daySlots.length > 0 && daySlots.every((s) => slotState(s, local) === "past");
    return { date, slots: daySlots, free, over };
  });

  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [selected, setSelected] = useState<Slot | null>(null);
  const firstOpenDay = byDay.find((d) => d.free > 0)?.date ?? local.date;
  const day = byDay.find((d) => d.date === pickedDay) ?? byDay.find((d) => d.date === firstOpenDay)!;
  const todayOver = day.date === local.date && day.over;

  return (
    <section
      id="book"
      aria-labelledby="book-title"
      className="scroll-mt-24 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="book-title" className="flex items-center gap-2 text-2xl font-bold">
            <CalendarCheck className="size-6 text-orange" aria-hidden="true" />
            {t("book.title")}
          </h2>
          <p className="mt-2 text-muted-foreground">{t("book.subtitle")}</p>
        </div>
      </div>

      {/* Day tabs: scroll sideways on phones, 7 columns on wide screens */}
      <div
        role="group"
        aria-label={t("book.days")}
        className="-mx-6 mt-6 flex snap-x gap-2 overflow-x-auto px-6 pb-1 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0"
      >
        {byDay.map((d) => {
          const active = d.date === day.date;
          const relative = d.date === local.date || d.date === addDays(local.date, 1);
          return (
            <button
              key={d.date}
              type="button"
              aria-pressed={active}
              onClick={() => setPickedDay(d.date)}
              className={cn(
                "flex min-w-[6.5rem] shrink-0 snap-start flex-col items-start rounded-2xl border px-3.5 py-3 text-left transition-[border-color,background-color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:min-w-0",
                active
                  ? "border-orange bg-orange/8 ring-2 ring-orange/25"
                  : "border-border/70 bg-card hover:border-heading/30",
              )}
            >
              <span className="text-sm font-bold text-heading">
                {relative ? formatDay(d.date, local.date, locale, t) : formatWeekday(d.date, locale)}
              </span>
              <span className="text-sm text-muted-foreground">{formatDateShort(d.date, locale)}</span>
              <span
                className={cn(
                  "mt-1.5 text-xs font-semibold",
                  d.free > 0 ? "text-success" : "text-muted-foreground",
                )}
              >
                {d.free > 0 ? t("book.freeCount", { n: d.free }) : t(d.over ? "book.dayOver" : "book.dayFull")}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-6" role="group" aria-label={t("book.slots")}>
        {todayOver && (
          <p className="mb-4 rounded-2xl bg-muted/70 px-4 py-3 text-sm font-medium text-ink">{t("book.todayOver")}</p>
        )}
        {day.slots.length === 0 ? (
          <p className="rounded-2xl bg-muted/70 px-4 py-6 text-center text-muted-foreground">{t("book.noSlots")}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
            {day.slots.map((slot) => {
              const state = slotState(slot, local);
              const left = slot.capacity - slot.booked_count;
              const label =
                state === "past"
                  ? t("book.past")
                  : state === "full"
                    ? t("book.full")
                    : left === 1
                      ? t("book.placeLeft")
                      : t("book.placesLeft", { n: left });
              return (
                <li key={slot.id}>
                  <button
                    type="button"
                    disabled={state !== "open"}
                    onClick={() => setSelected(slot)}
                    className={cn(
                      "flex w-full flex-col items-center justify-center rounded-xl border px-2 py-3 transition-[border-color,background-color,box-shadow,transform] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      state === "open"
                        ? "border-border/70 bg-card shadow-xs hover:border-orange hover:shadow-soft motion-safe:hover:-translate-y-0.5"
                        : "cursor-not-allowed border-transparent bg-muted/60",
                    )}
                  >
                    <span
                      className={cn(
                        "text-lg font-bold tabular-nums",
                        state === "open" ? "text-heading" : "text-muted-foreground/70 line-through decoration-1",
                      )}
                    >
                      {formatTime(slot.start_time)}
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        state !== "open"
                          ? "text-muted-foreground/80"
                          : left === 1
                            ? "text-warning"
                            : "text-success",
                      )}
                    >
                      {label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="grid-cols-1 rounded-3xl p-6 sm:max-w-md sm:p-8">
          {/* Keyed by slot, so the form starts fresh for every slot */}
          {selected && (
            <BookingForm
              key={selected.id}
              centre={centre}
              slot={selected}
              dayLabel={formatDay(selected.date, local.date, locale, t)}
            />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function BookingForm({ centre, slot, dayLabel }: { centre: Centre; slot: Slot; dayLabel: string }) {
  const { t } = useI18n();
  const [state, dispatch, pending] = useActionState<BookState, FormData>(bookSlot, { error: null });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [clientError, setClientError] = useState<BookError | null>(null);
  const error = clientError ?? state.error;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Quick checks here; the server checks everything again.
    if (name.trim().length < 2) return setClientError("name");
    if (!normalizeUzPhone(phone)) return setClientError("phone");
    setClientError(null);
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data)); // on success the server redirects to the ticket
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5">
      <DialogHeader className="text-left">
        <p className="text-sm font-semibold tracking-wide text-orange uppercase">{t("book.title")}</p>
        <DialogTitle className="text-2xl leading-tight font-extrabold text-heading">
          {t("book.dialogTitle", { day: dayLabel, time: formatTime(slot.start_time) })}
        </DialogTitle>
        <DialogDescription>{t("book.dialogBody", { centre: centre.name })}</DialogDescription>
      </DialogHeader>

      <input type="hidden" name="slot_id" value={slot.id} />

      <div className="grid grid-cols-1 gap-2">
        <Label htmlFor="book-name" className="font-semibold text-heading">
          {t("book.name")}
        </Label>
        <Input
          id="book-name"
          name="name"
          autoComplete="name"
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t("book.namePlaceholder")}
          aria-invalid={error === "name" || undefined}
          aria-describedby={error === "name" ? "book-error" : undefined}
          className="h-14 rounded-xl px-4 text-lg md:text-lg"
        />
      </div>

      <div className="grid grid-cols-1 gap-2">
        <Label htmlFor="book-phone" className="font-semibold text-heading">
          {t("book.phone")}
        </Label>
        <PhoneInput
          id="book-phone"
          name="phone"
          value={phone}
          onChange={setPhone}
          invalid={error === "phone"}
          describedBy={error === "phone" ? "book-error book-phone-hint" : "book-phone-hint"}
        />
        <p id="book-phone-hint" className="text-sm text-muted-foreground">
          {t("book.phoneHint")}
        </p>
      </div>

      {error && (
        <p
          id="book-error"
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-danger/8 px-3.5 py-3 text-sm font-medium text-danger"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t(ERROR_KEY[error])}
        </p>
      )}

      <Button type="submit" variant="cta" size="xl" disabled={pending} className="h-14 w-full text-lg">
        {pending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            {t("book.submitting")}
          </>
        ) : (
          t("book.submit")
        )}
      </Button>
    </form>
  );
}
