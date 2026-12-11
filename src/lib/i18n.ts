// Tiny i18n: one flat dictionary per language. English is the source of truth;
// TypeScript makes sure every key also exists in Uzbek.
// Use {name} placeholders for values, e.g. t("queue.updated", { min: 3 }).

export const LOCALES = ["en", "uz"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

const en = {
  "nav.home": "Termius home",
  "nav.main": "Main",
  "nav.centres": "Centres",
  "nav.howItWorks": "How it works",
  "nav.admin": "Admin",
  "nav.openMenu": "Open menu",
  "nav.closeMenu": "Close menu",

  "lang.label": "Language",
  "theme.toggle": "Switch light / dark mode",

  "footer.pilot": "Pilot project by Group 4, NewUU × Uzum",
  "footer.dataNote": "Queue data in the pilot is updated by centre staff.",

  "home.badge": "Pilot · Tashkent",
  "home.title": "Know the queue before you go.",
  "home.subtitle":
    "See the live queue and free time slots at Public Services Centres (DXM), so you can decide: go now or later.",
  "home.ctaCentres": "See centres",

  "notFound.title": "Page not found",
  "notFound.body": "This page doesn't exist yet.",
  "notFound.back": "Back to home",
};

export type TKey = keyof typeof en;

const uz: Record<TKey, string> = {
  "nav.home": "Termius bosh sahifasi",
  "nav.main": "Asosiy",
  "nav.centres": "Markazlar",
  "nav.howItWorks": "Qanday ishlaydi",
  "nav.admin": "Admin",
  "nav.openMenu": "Menyuni ochish",
  "nav.closeMenu": "Menyuni yopish",

  "lang.label": "Til",
  "theme.toggle": "Yorug' / tungi rejimni almashtirish",

  "footer.pilot": "Group 4 pilot loyihasi, NewUU × Uzum",
  "footer.dataNote": "Pilot davomida navbat ma'lumotlarini markaz xodimlari yangilaydi.",

  "home.badge": "Pilot · Toshkent",
  "home.title": "Borishdan oldin navbatni biling.",
  "home.subtitle":
    "Davlat xizmatlari markazlaridagi (DXM) jonli navbat va bo'sh vaqtlarni ko'ring: hozir borasizmi yoki keyinroqmi, oldindan hal qiling.",
  "home.ctaCentres": "Markazlarni ko'rish",

  "notFound.title": "Sahifa topilmadi",
  "notFound.body": "Bu sahifa hali mavjud emas.",
  "notFound.back": "Bosh sahifaga qaytish",
};

export const dictionaries: Record<Locale, Record<TKey, string>> = { en, uz };

export function translate(
  locale: Locale,
  key: TKey,
  vars?: Record<string, string | number>,
): string {
  const text = dictionaries[locale][key] ?? dictionaries.en[key] ?? key;
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
