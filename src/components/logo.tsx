import { cn } from "@/lib/utils";

/**
 * Termius mark: a "T" whose stem is a queue. The bar is the service desk,
 * the orange dot is the person being served now, and the fading dots behind
 * them are the queue getting shorter.
 */
export function LogoMark({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
      className={cn("size-8 shrink-0", className)}
    >
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="8.5"
        className={
          onDark
            ? "fill-white/8 stroke-white/16"
            : "fill-navy stroke-transparent dark:fill-[#1a2a4d] dark:stroke-white/15"
        }
      />
      <rect x="8" y="7" width="16" height="3.5" rx="1.75" fill="#FFFFFF" />
      <circle cx="16" cy="15" r="2.4" fill="#E86A1F" />
      <circle cx="16" cy="20.5" r="2.2" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="16" cy="25.75" r="2" fill="#FFFFFF" fillOpacity="0.45" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("text-xl font-extrabold tracking-tight text-heading", className)}>
      Termius
    </span>
  );
}
