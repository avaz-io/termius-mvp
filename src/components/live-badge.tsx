"use client";

import { useI18n } from "@/components/i18n-provider";
import type { LiveState } from "@/lib/realtime";
import { cn } from "@/lib/utils";

/** The signature pulsing dot. Orange while live updates flow, grey otherwise. */
export function LiveDot({ state = "live", className }: { state?: LiveState; className?: string }) {
  const live = state === "live";
  return (
    <span aria-hidden="true" className={cn("relative inline-flex size-2.5 shrink-0", className)}>
      {live && (
        <span className="absolute inline-flex size-full rounded-full bg-orange opacity-70 motion-safe:animate-ping" />
      )}
      <span
        className={cn(
          "relative inline-flex size-full rounded-full",
          live ? "bg-orange" : "bg-muted-foreground/60",
        )}
      />
    </span>
  );
}

/** "● LIVE" label. Says "Connecting…" / "Reconnecting…" when updates are not flowing. */
export function LiveBadge({ state = "live", className }: { state?: LiveState; className?: string }) {
  const { t } = useI18n();
  const label = state === "live" ? t("live.live") : state === "connecting" ? t("live.connecting") : t("live.offline");
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-2 text-xs font-bold tracking-wider",
        state === "live" ? "text-orange uppercase" : "text-muted-foreground",
        className,
      )}
    >
      <LiveDot state={state} />
      {label}
    </span>
  );
}
