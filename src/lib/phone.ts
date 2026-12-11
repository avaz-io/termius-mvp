// Uzbek phone numbers: +998 followed by 9 digits (2-digit operator/area code + 7).

/** "+998 90 123 45 67", or null if it isn't a valid Uzbek number. Accepts 9 local digits or 998 + 9 digits. */
export function normalizeUzPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let local: string;
  if (digits.length === 12 && digits.startsWith("998")) local = digits.slice(3);
  else if (digits.length === 9) local = digits;
  else return null;
  if (local.startsWith("0")) return null;
  return `+998 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5, 7)} ${local.slice(7)}`;
}

/** Formats the local part while typing: "901234567" -> "90 123 45 67". A pasted +998 prefix is dropped. */
export function formatUzPhoneInput(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.length > 9 && digits.startsWith("998")) digits = digits.slice(3);
  digits = digits.slice(0, 9);
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
    .filter(Boolean)
    .join(" ");
}
