"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { BellRing, CircleCheck, Loader2, TriangleAlert } from "lucide-react";
import { reserveAlert, type AlertState } from "@/app/centres/actions";
import { useI18n } from "@/components/i18n-provider";
import { LiveDot } from "@/components/live-badge";
import { PhoneInput } from "@/components/phone-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useGoNowWatch } from "@/hooks/use-go-now-watch";
import { ALERT_THRESHOLDS, DEFAULT_ALERT_THRESHOLD } from "@/lib/alerts";
import { normalizeUzPhone } from "@/lib/phone";
import { formatWait, waitMinutes } from "@/lib/queue";
import { track } from "@/lib/track";
import type { QueueStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type AlertCentre = { id: string; name: string; avg_service_min: number };

/**
 * "Don't wait blindly" card: pre-order a Go-now alert (5,000 UZS per visit,
 * nothing is charged in the pilot). While the page is open it also watches the
 * live queue and alerts on this page when the wait drops under the limit.
 */
export function GoNowCard({
  centre,
  queue,
  className,
}: {
  centre: AlertCentre;
  queue: QueueStatus | null;
  className?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [threshold, setThreshold] = useGoNowWatch(centre.id);

  return (
    <section
      aria-labelledby={`go-now-${centre.id}`}
      className={cn(
        "relative isolate overflow-hidden rounded-3xl border-2 border-orange/60 bg-card p-6 shadow-soft sm:p-8",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-16 -z-10 size-56 rounded-full bg-orange/15 blur-3xl dark:bg-orange/10"
      />
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-orange text-white shadow-soft">
          <BellRing className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold tracking-wide text-orange uppercase">{t("pricing.alert.name")}</p>
          <h2 id={`go-now-${centre.id}`} className="mt-0.5 text-xl font-bold sm:text-2xl">
            {t("alert.title")}
          </h2>
        </div>
      </div>
      <p className="mt-4 text-ink">{t("alert.body")}</p>
      <p className="mt-4 flex flex-wrap items-baseline gap-x-2">
        <span className="text-3xl font-extrabold text-heading">{t("pricing.alert.price")}</span>
        <span className="text-muted-foreground">{t("pricing.alert.per")}</span>
        <span className="w-full text-sm font-medium text-orange">{t("pricing.alert.desc")}</span>
      </p>

      {threshold !== null ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-success/10 px-4 py-3 ring-1 ring-success/25 ring-inset">
          <p className="flex items-center gap-2 text-sm font-semibold text-success">
            <LiveDot />
            {t("alert.watching", { n: threshold })}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setThreshold(null)}>
            {t("alert.stop")}
          </Button>
        </div>
      ) : (
        <Button variant="cta" size="xl" className="mt-5 h-14 w-full text-lg" onClick={() => setOpen(true)}>
          <BellRing aria-hidden="true" />
          {t("alert.cta")}
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="grid-cols-1 rounded-3xl p-6 sm:max-w-md sm:p-8">
          {open && (
            <AlertForm centre={centre} onReserved={setThreshold} onDone={() => setOpen(false)} />
          )}
        </DialogContent>
      </Dialog>

      {threshold !== null && queue && (
        <GoNowWatcher key={threshold} centre={centre} queue={queue} threshold={threshold} />
      )}
    </section>
  );
}

function AlertForm({
  centre,
  onReserved,
  onDone,
}: {
  centre: AlertCentre;
  onReserved: (threshold: number) => void;
  onDone: () => void;
}) {
  const { t } = useI18n();
  const [state, dispatch, pending] = useActionState<AlertState, FormData>(reserveAlert, { status: "idle" });
  const [phone, setPhone] = useState("");
  const [choice, setChoice] = useState<number>(DEFAULT_ALERT_THRESHOLD);
  const [phoneError, setPhoneError] = useState(false);
  const reported = useRef(false);

  // After a successful pre-order: count it once and start watching on this page.
  useEffect(() => {
    if (state.status !== "ok" || reported.current) return;
    reported.current = true;
    track("alert_preorder", centre.id);
    onReserved(state.threshold);
  }, [state, centre.id, onReserved]);

  if (state.status === "ok") {
    return <AlertSuccess threshold={state.threshold} onDone={onDone} />;
  }

  const showPhoneError = phoneError || (state.status === "error" && state.error === "phone");

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!normalizeUzPhone(phone)) return setPhoneError(true);
    setPhoneError(false);
    const data = new FormData(event.currentTarget);
    startTransition(() => dispatch(data));
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5">
      <DialogHeader className="text-left">
        <p className="flex items-center gap-1.5 text-sm font-semibold tracking-wide text-orange uppercase">
          <BellRing className="size-4" aria-hidden="true" />
          {t("pricing.alert.price")} · {t("pricing.alert.per")}
        </p>
        <DialogTitle className="text-2xl leading-tight font-extrabold text-heading">
          {t("alert.dialogTitle")}
        </DialogTitle>
        <DialogDescription>{t("alert.dialogBody", { centre: centre.name })}</DialogDescription>
      </DialogHeader>

      <input type="hidden" name="centre_id" value={centre.id} />

      <div className="grid grid-cols-1 gap-2">
        <Label htmlFor="alert-phone" className="font-semibold text-heading">
          {t("book.phone")}
        </Label>
        <PhoneInput
          id="alert-phone"
          name="phone"
          value={phone}
          onChange={setPhone}
          invalid={showPhoneError}
          describedBy={showPhoneError ? "alert-error" : undefined}
        />
      </div>

      <fieldset className="grid min-w-0 grid-cols-1 gap-2">
        <legend className="mb-2 text-sm font-semibold text-heading">{t("alert.threshold")}</legend>
        <div className="grid grid-cols-4 gap-2">
          {ALERT_THRESHOLDS.map((n) => (
            <label key={n} className="cursor-pointer">
              <input
                type="radio"
                name="threshold"
                value={n}
                checked={choice === n}
                onChange={() => setChoice(n)}
                className="peer sr-only"
              />
              <span className="flex h-12 items-center justify-center rounded-xl border border-border/70 px-1 font-bold whitespace-nowrap text-heading transition-colors peer-checked:border-orange peer-checked:bg-orange peer-checked:text-white peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50">
                {t("alert.minutes", { n })}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {(showPhoneError || state.status === "error") && (
        <p
          id="alert-error"
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-danger/8 px-3.5 py-3 text-sm font-medium text-danger"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t(showPhoneError ? "book.error.phone" : "alert.error.failed")}
        </p>
      )}

      <div className="grid grid-cols-1 gap-2">
        <Button type="submit" variant="cta" size="xl" disabled={pending} className="h-14 w-full text-lg">
          {pending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              {t("alert.submitting")}
            </>
          ) : (
            t("alert.submit")
          )}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t("alert.noCharge")} {t("pricing.alert.desc")}.
        </p>
      </div>
    </form>
  );
}

type Permission = "unsupported" | NotificationPermission;

function currentPermission(): Permission {
  return typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported";
}

function AlertSuccess({ threshold, onDone }: { threshold: number; onDone: () => void }) {
  const { t } = useI18n();
  const [permission, setPermission] = useState<Permission>(currentPermission);

  // Only asked when the visitor taps the button: never on page load.
  function askPermission() {
    Notification.requestPermission().then(setPermission, () => setPermission("denied"));
  }

  return (
    <div className="grid grid-cols-1 gap-5 text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-success/12 text-success">
        <CircleCheck className="size-9" aria-hidden="true" />
      </span>
      <DialogHeader className="items-center text-center">
        <DialogTitle className="text-2xl font-extrabold text-heading">{t("alert.successTitle")}</DialogTitle>
        <DialogDescription className="text-base text-ink">{t("alert.successBody")}</DialogDescription>
      </DialogHeader>
      <p className="rounded-2xl bg-muted/70 px-4 py-3 text-sm text-muted-foreground">
        {t("alert.watchNote", { n: threshold })}
      </p>
      {permission === "default" && (
        <Button variant="outline" size="xl" className="h-12" onClick={askPermission}>
          <BellRing aria-hidden="true" />
          {t("alert.enableNotifications")}
        </Button>
      )}
      {permission === "granted" && <p className="text-sm font-medium text-success">{t("alert.notificationsOn")}</p>}
      {permission === "denied" && (
        <p className="text-sm text-muted-foreground">{t("alert.notificationsBlocked")}</p>
      )}
      <Button variant="cta" size="xl" className="h-12" onClick={onDone}>
        {t("alert.done")}
      </Button>
    </div>
  );
}

/**
 * Fires once when the estimated wait drops under the limit (toast + browser
 * notification if allowed), and again only after it has gone back above it.
 */
function GoNowWatcher({
  centre,
  queue,
  threshold,
}: {
  centre: AlertCentre;
  queue: QueueStatus;
  threshold: number;
}) {
  const { t } = useI18n();
  const fired = useRef(false);
  const minutes = waitMinutes(queue.waiting_count, centre.avg_service_min);
  const below = !queue.is_down && minutes < threshold;

  useEffect(() => {
    if (!below) {
      fired.current = false;
      return;
    }
    if (fired.current) return;
    fired.current = true;

    const title = t("alert.goNow", { wait: formatWait(minutes, t), centre: centre.name });
    const body = t("alert.goNowBody");
    toast.success(title, { id: `go-now-${centre.id}`, description: body, duration: 20_000 });
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body, icon: "/icon.svg", tag: `go-now-${centre.id}` });
      }
    } catch {
      // Some mobile browsers only allow notifications from a service worker: the toast is enough.
    }
  }, [below, minutes, t, centre.id, centre.name]);

  return null;
}
