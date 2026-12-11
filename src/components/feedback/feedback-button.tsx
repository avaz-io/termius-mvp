"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, MessageSquareHeart, Star, TriangleAlert } from "lucide-react";
import { sendFeedback } from "@/app/feedback-actions";
import { useI18n } from "@/components/i18n-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { FEEDBACK_MAX_LENGTH, FEEDBACK_RATINGS } from "@/lib/feedback";
import type { TKey } from "@/lib/i18n";
import { visitorIdForFeedback } from "@/lib/track";
import { cn } from "@/lib/utils";

/**
 * Floating "Feedback" button on every public page (not in the staff panel).
 * On phones it is a small round button that slides away while you scroll down
 * and comes back when you scroll up, so it never sits on top of what you read.
 */
export function FeedbackButton() {
  const pathname = usePathname();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const hidden = useHideWhileScrollingDown();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;

  function openDialog() {
    setFormKey((k) => k + 1); // a fresh form each time
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-haspopup="dialog"
        className={cn(
          "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex size-13 items-center justify-center gap-2 rounded-full bg-navy text-white shadow-lift ring-1 ring-white/10 transition-[translate,opacity,background-color] duration-300 outline-none hover:bg-navy/90 focus-visible:ring-[3px] focus-visible:ring-orange/60 motion-reduce:transition-none sm:right-6 sm:bottom-6 sm:h-12 sm:w-auto sm:px-5 dark:bg-[#22304d] dark:hover:bg-[#2a3a5c]",
          hidden && "pointer-events-none translate-y-24 opacity-0 focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:opacity-100",
        )}
      >
        <MessageSquareHeart className="size-6 sm:size-5" aria-hidden="true" />
        <span className="sr-only font-semibold sm:not-sr-only">{t("feedback.button")}</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="grid-cols-1 rounded-3xl p-6 sm:max-w-md sm:p-8">
          <FeedbackForm key={formKey} onSent={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function FeedbackForm({ onSent }: { onSent: () => void }) {
  const { t } = useI18n();
  const [rating, setRating] = useState(0);
  const [preview, setPreview] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<"rating" | "failed" | null>(null);
  const [pending, startTransition] = useTransition();
  const shown = preview || rating;
  const left = FEEDBACK_MAX_LENGTH - message.length;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!rating) return setError("rating");
    setError(null);
    const data = new FormData(event.currentTarget);
    data.set("page", window.location.pathname);
    const visitorId = visitorIdForFeedback();
    if (visitorId) data.set("visitor_id", visitorId);
    startTransition(async () => {
      const result = await sendFeedback({ status: "idle" }, data).catch(() => null);
      if (result?.status === "ok") {
        toast.success(t("feedback.thanks"), { description: t("feedback.thanksBody") });
        onSent();
      } else {
        setError(result?.status === "error" ? result.error : "failed");
      }
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-1 gap-5">
      <DialogHeader className="text-left">
        <p className="flex items-center gap-1.5 text-sm font-semibold tracking-wide text-orange uppercase">
          <MessageSquareHeart className="size-4" aria-hidden="true" />
          {t("feedback.button")}
        </p>
        <DialogTitle className="text-2xl leading-tight font-extrabold text-heading">
          {t("feedback.title")}
        </DialogTitle>
        <DialogDescription>{t("feedback.body")}</DialogDescription>
      </DialogHeader>

      <fieldset className="grid min-w-0 grid-cols-1 gap-2" aria-describedby={error === "rating" ? "feedback-error" : undefined}>
        <legend className="sr-only">{t("feedback.rating")}</legend>
        <div className="flex items-center gap-1" onPointerLeave={() => setPreview(0)}>
          {FEEDBACK_RATINGS.map((n) => (
            <label
              key={n}
              onPointerEnter={(event) => event.pointerType === "mouse" && setPreview(n)}
              className="grid size-12 cursor-pointer place-items-center rounded-xl transition-colors outline-none hover:bg-muted has-[input:focus-visible]:ring-[3px] has-[input:focus-visible]:ring-ring/50"
            >
              <input
                type="radio"
                name="rating"
                value={n}
                checked={rating === n}
                onChange={() => {
                  setRating(n);
                  if (error === "rating") setError(null);
                }}
                aria-label={t("feedback.star", { n })}
                className="sr-only"
              />
              <Star
                aria-hidden="true"
                className={cn(
                  "size-9 transition-[color,fill,scale] duration-150 motion-reduce:transition-none",
                  n <= shown ? "scale-105 fill-orange text-orange" : "fill-transparent text-muted-foreground/45",
                )}
                strokeWidth={1.75}
              />
            </label>
          ))}
        </div>
        <p aria-live="polite" className={cn("h-5 text-sm font-semibold", shown ? "text-heading" : "text-muted-foreground")}>
          {shown ? t(`feedback.rate.${shown}` as TKey) : t("feedback.pick")}
        </p>
      </fieldset>

      <div className="grid grid-cols-1 gap-2">
        <Label htmlFor="feedback-message" className="font-semibold text-heading">
          {t("feedback.message")}
          <span className="font-normal text-muted-foreground">({t("feedback.optional")})</span>
        </Label>
        <textarea
          id="feedback-message"
          name="message"
          rows={4}
          maxLength={FEEDBACK_MAX_LENGTH}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder={t("feedback.placeholder")}
          aria-describedby={left <= 200 ? "feedback-left" : undefined}
          className="min-h-28 w-full resize-y rounded-xl border border-input bg-transparent px-4 py-3 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30"
        />
        {left <= 200 && (
          <p id="feedback-left" className="text-right text-sm text-muted-foreground">
            {t("feedback.charsLeft", { n: left })}
          </p>
        )}
      </div>

      {error && (
        <p
          id="feedback-error"
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-danger/8 px-3.5 py-3 text-sm font-medium text-danger"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t(error === "rating" ? "feedback.error.rating" : "feedback.error.failed")}
        </p>
      )}

      <Button type="submit" variant="cta" size="xl" disabled={pending} className="h-14 w-full text-lg">
        {pending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden="true" />
            {t("feedback.sending")}
          </>
        ) : (
          t("feedback.submit")
        )}
      </Button>
    </form>
  );
}

/** On phones: true while the visitor scrolls down the page, false when they scroll up or reach the end. */
function useHideWhileScrollingDown() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const phone = window.matchMedia("(max-width: 639px)");
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 96;
      if (!phone.matches || y < 64 || atEnd) {
        setHidden(false);
        lastY = y;
        return;
      }
      if (Math.abs(y - lastY) < 12) return; // ignore small jitters
      setHidden(y > lastY);
      lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return hidden;
}
