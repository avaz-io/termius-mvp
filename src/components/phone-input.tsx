"use client";

import { formatUzPhoneInput } from "@/lib/phone";
import { cn } from "@/lib/utils";

/** Uzbek phone field: a fixed "+998" prefix, the rest formatted as "90 123 45 67" while typing. */
export function PhoneInput({
  id,
  name,
  value,
  onChange,
  invalid,
  describedBy,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-14 items-center rounded-xl border border-input bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 dark:bg-input/30",
        invalid && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
      )}
    >
      <span aria-hidden="true" className="pr-2 pl-4 text-lg font-semibold text-muted-foreground select-none">
        +998
      </span>
      <input
        id={id}
        name={name}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="90 123 45 67"
        value={value}
        onChange={(event) => onChange(formatUzPhoneInput(event.target.value))}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="h-full min-w-0 flex-1 bg-transparent pr-4 text-lg text-foreground tabular-nums outline-none placeholder:text-muted-foreground/70"
      />
    </div>
  );
}
