// Tiny i18n: one flat dictionary per language. English is the source of truth;
// TypeScript makes sure every key also exists in Uzbek.
// Use {name} placeholders for values, e.g. t("updated.min", { n: 3 }).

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

  // Shared queue vocabulary
  "live.live": "Live",
  "live.connecting": "Connecting…",
  "live.offline": "Reconnecting…",
  "status.short": "Short wait",
  "status.medium": "Moderate wait",
  "status.long": "Long wait",
  "status.down": "System down",
  "queue.waitingOne": "person waiting",
  "queue.waitingMany": "people waiting",
  "queue.estimatedWait": "Estimated wait",
  "queue.nowServing": "Now serving",
  "queue.pilotNote": "Pilot: queue updated by centre staff",
  "wait.none": "No wait",
  "wait.min": "~{m} min",
  "wait.h": "~{h} h",
  "wait.hmin": "~{h} h {m} min",
  "updated.now": "Updated just now",
  "updated.min": "Updated {n} min ago",
  "updated.h": "Updated {n} h ago",
  "updated.d": "Updated {n} d ago",
  "updated.stale": "may be out of date",
  "day.today": "Today",
  "day.tomorrow": "Tomorrow",

  // Landing: hero
  "home.badge": "Pilot · Tashkent",
  "home.title": "Know the queue before you go.",
  "home.subtitle":
    "See the live queue and free time slots at Public Services Centres (DXM), so you can decide: go now or later.",
  "home.ctaCentres": "See centres",
  "preview.label": "Preview",
  "preview.centre": "Public Services Centre · Tashkent",
  "preview.queue": "Queue",
  "preview.alertTitle": "Go-now alert",
  "preview.alertBody": "We'll text you when the wait drops below 15 min.",

  // Landing: problem
  "problem.eyebrow": "The problem",
  "problem.title": "Nobody knows the wait until they're already in line.",
  "problem.subtitle": "We asked students about their last visit to a government office.",
  "problem.unknown": "didn't know how long they would wait",
  "problem.over30": "waited more than 30 minutes",
  "problem.work": "lost work time to the visit",
  "problem.return": "had to come back another day",
  "problem.caption": "Survey of 24 students",

  // Landing: how it works
  "how.eyebrow": "How it works",
  "how.title": "Three steps to stop waiting in line",
  "how.step": "Step {n}",
  "how.step1.title": "See the live queue",
  "how.step1.body":
    "Check how many people are waiting at each centre, and how long it will take, before you leave.",
  "how.step2.title": "Book a free time slot",
  "how.step2.body": "Pick a 30-minute slot that suits you and get a booking code.",
  "how.step3.title": 'Get a "go now" alert',
  "how.step3.body":
    "We text you when the queue gets short, and warn you if the centre's system is down.",

  // Landing: pricing
  "pricing.eyebrow": "Pricing",
  "pricing.title": "Checking is free. Pay only for the alert.",
  "pricing.free.name": "Free",
  "pricing.free.price": "0 UZS",
  "pricing.free.desc": "Live queue + slot booking",
  "pricing.free.f1": "Live queue at every centre",
  "pricing.free.f2": "Estimated wait time",
  "pricing.free.f3": "Book a free 30-minute slot",
  "pricing.free.cta": "See centres",
  "pricing.alert.name": "Go-now alert",
  "pricing.alert.price": "5,000 UZS",
  "pricing.alert.per": "per visit",
  "pricing.alert.desc": "About 7 minutes of average pay",
  "pricing.alert.f1": "Text when the queue gets short",
  "pricing.alert.f2": "Warning if the centre's system is down",
  "pricing.alert.f3": "You choose your wait limit",
  "pricing.alert.cta": "Pre-order an alert",
  "pricing.alert.note": "Payment via Click/Payme is coming soon. Pre-ordering is free: nothing is charged.",
  "pricing.footnote":
    "Average wage ≈ 7.27M UZS a month ≈ 41,000 UZS an hour, so 5,000 UZS ≈ 7 minutes of pay.",

  // Landing: final call to action
  "cta.title": "Don't lose another afternoon in line.",
  "cta.body": "See which centre has the shortest queue right now.",
  "cta.button": "See live queues",

  // Centres list
  "centres.title": "Public Services Centres",
  "centres.subtitle": "Live queues in Tashkent. Pick a centre with a short wait.",
  "centres.search": "Search by name or district",
  "centres.sort": "Sort centres",
  "centres.sortWait": "Shortest wait",
  "centres.sortName": "Name (A–Z)",
  "centres.empty": 'No centres match "{q}".',
  "centres.error": "Couldn't load the queue. Check your connection and try again.",
  "centres.retry": "Try again",
  "centres.view": "View",

  // Centre page
  "centre.back": "All centres",
  "centre.hours": "Open {hours}",
  "centre.downTitle": "The centre's system is down",
  "centre.downBody": "Services may not be available right now. It's better to come later.",
  "centre.bestTime": "Best time to go",
  "centre.goNow": "Go now: the queue is short.",
  "centre.goMedium": "Moderate queue. A booked time slot saves you the wait.",
  "centre.goLater": "The queue is long right now. Book a time slot instead.",
  "centre.goDown": "Wait until the system is back, or book a later slot.",
  "centre.nextSlot": "Next free slot",
  "centre.placesFree": "{n} of {c} places free",
  "centre.noSlots": "No free slots in the next 7 days.",
  "centre.bookTitle": "Book a time slot",
  "centre.bookBody": "Pick a free 30-minute slot and get a booking code.",
  "centre.bookSoon": "Online booking opens in the next update.",
  "centre.notFoundTitle": "Centre not found",
  "centre.notFoundBody": "We couldn't find this centre.",
  "centre.errorTitle": "Couldn't load this centre",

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

  "live.live": "Jonli",
  "live.connecting": "Ulanmoqda…",
  "live.offline": "Qayta ulanmoqda…",
  "status.short": "Navbat qisqa",
  "status.medium": "O'rtacha navbat",
  "status.long": "Navbat uzun",
  "status.down": "Tizim ishlamayapti",
  "queue.waitingOne": "kishi navbatda",
  "queue.waitingMany": "kishi navbatda",
  "queue.estimatedWait": "Taxminiy kutish",
  "queue.nowServing": "Hozir qabulda",
  "queue.pilotNote": "Pilot: navbatni markaz xodimlari yangilaydi",
  "wait.none": "Navbat yo'q",
  "wait.min": "~{m} daq",
  "wait.h": "~{h} soat",
  "wait.hmin": "~{h} soat {m} daq",
  "updated.now": "Hozirgina yangilandi",
  "updated.min": "{n} daqiqa oldin yangilandi",
  "updated.h": "{n} soat oldin yangilandi",
  "updated.d": "{n} kun oldin yangilandi",
  "updated.stale": "eskirgan bo'lishi mumkin",
  "day.today": "Bugun",
  "day.tomorrow": "Ertaga",

  "home.badge": "Pilot · Toshkent",
  "home.title": "Borishdan oldin navbatni biling.",
  "home.subtitle":
    "Davlat xizmatlari markazlaridagi (DXM) jonli navbat va bo'sh vaqtlarni ko'ring: hozir borasizmi yoki keyinroqmi, oldindan hal qiling.",
  "home.ctaCentres": "Markazlarni ko'rish",
  "preview.label": "Namuna",
  "preview.centre": "Davlat xizmatlari markazi · Toshkent",
  "preview.queue": "Navbat",
  "preview.alertTitle": "\"Hozir boring\" xabari",
  "preview.alertBody": "Kutish 15 daqiqadan kamaysa, SMS yuboramiz.",

  "problem.eyebrow": "Muammo",
  "problem.title": "Navbat qanchaligini unga kelib turmaguncha hech kim bilmaydi.",
  "problem.subtitle": "Talabalardan davlat idorasiga oxirgi tashrifi haqida so'radik.",
  "problem.unknown": "qancha kutishini oldindan bilmagan",
  "problem.over30": "30 daqiqadan ko'proq kutgan",
  "problem.work": "tashrif uchun ish vaqtini yo'qotgan",
  "problem.return": "boshqa kuni qayta kelishga majbur bo'lgan",
  "problem.caption": "24 nafar talaba o'rtasida so'rovnoma",

  "how.eyebrow": "Qanday ishlaydi",
  "how.title": "Navbatda kutmaslik uchun uch qadam",
  "how.step": "{n}-qadam",
  "how.step1.title": "Jonli navbatni ko'ring",
  "how.step1.body":
    "Chiqishdan oldin har bir markazda nechta odam kutayotgani va qancha vaqt ketishini bilib oling.",
  "how.step2.title": "Bepul vaqtni band qiling",
  "how.step2.body": "O'zingizga qulay 30 daqiqalik vaqtni tanlang va bron kodini oling.",
  "how.step3.title": "\"Hozir boring\" xabarini oling",
  "how.step3.body":
    "Navbat qisqarganda SMS yuboramiz, markaz tizimi ishlamay qolsa ogohlantiramiz.",

  "pricing.eyebrow": "Narxlar",
  "pricing.title": "Tekshirish bepul. Faqat xabar uchun to'laysiz.",
  "pricing.free.name": "Bepul",
  "pricing.free.price": "0 so'm",
  "pricing.free.desc": "Jonli navbat + vaqt band qilish",
  "pricing.free.f1": "Har bir markazda jonli navbat",
  "pricing.free.f2": "Taxminiy kutish vaqti",
  "pricing.free.f3": "30 daqiqalik vaqtni bepul band qilish",
  "pricing.free.cta": "Markazlarni ko'rish",
  "pricing.alert.name": "\"Hozir boring\" xabari",
  "pricing.alert.price": "5 000 so'm",
  "pricing.alert.per": "har bir tashrif uchun",
  "pricing.alert.desc": "O'rtacha ish haqining taxminan 7 daqiqasi",
  "pricing.alert.f1": "Navbat qisqarganda SMS",
  "pricing.alert.f2": "Markaz tizimi ishlamasa ogohlantirish",
  "pricing.alert.f3": "Kutish chegarasini o'zingiz tanlaysiz",
  "pricing.alert.cta": "Oldindan buyurtma berish",
  "pricing.alert.note":
    "Click/Payme orqali to'lov tez orada. Oldindan buyurtma bepul: hech qanday pul yechilmaydi.",
  "pricing.footnote":
    "O'rtacha ish haqi ≈ oyiga 7,27 mln so'm ≈ soatiga 41 000 so'm, ya'ni 5 000 so'm ≈ 7 daqiqalik ish haqi.",

  "cta.title": "Navbatda yana bir kunni yo'qotmang.",
  "cta.body": "Hozir qaysi markazda navbat eng qisqa ekanini ko'ring.",
  "cta.button": "Jonli navbatlarni ko'rish",

  "centres.title": "Davlat xizmatlari markazlari",
  "centres.subtitle": "Toshkentdagi jonli navbatlar. Navbati qisqa markazni tanlang.",
  "centres.search": "Nomi yoki tumani bo'yicha qidirish",
  "centres.sort": "Markazlarni saralash",
  "centres.sortWait": "Eng qisqa kutish",
  "centres.sortName": "Nomi (A–Z)",
  "centres.empty": "\"{q}\" bo'yicha markaz topilmadi.",
  "centres.error": "Navbatni yuklab bo'lmadi. Internetni tekshirib, qayta urinib ko'ring.",
  "centres.retry": "Qayta urinish",
  "centres.view": "Ko'rish",

  "centre.back": "Barcha markazlar",
  "centre.hours": "Ish vaqti {hours}",
  "centre.downTitle": "Markaz tizimi ishlamayapti",
  "centre.downBody": "Hozir xizmatlar ko'rsatilmasligi mumkin. Keyinroq kelgan ma'qul.",
  "centre.bestTime": "Borish uchun eng yaxshi vaqt",
  "centre.goNow": "Hozir boring: navbat qisqa.",
  "centre.goMedium": "Navbat o'rtacha. Vaqtni band qilsangiz, kutmaysiz.",
  "centre.goLater": "Hozir navbat uzun. Yaxshisi, vaqtni band qiling.",
  "centre.goDown": "Tizim tiklanishini kuting yoki keyingi vaqtni band qiling.",
  "centre.nextSlot": "Keyingi bo'sh vaqt",
  "centre.placesFree": "{c} tadan {n} ta joy bo'sh",
  "centre.noSlots": "Keyingi 7 kunda bo'sh vaqt yo'q.",
  "centre.bookTitle": "Vaqtni band qilish",
  "centre.bookBody": "Bo'sh 30 daqiqalik vaqtni tanlang va bron kodini oling.",
  "centre.bookSoon": "Onlayn bron keyingi yangilanishda ochiladi.",
  "centre.notFoundTitle": "Markaz topilmadi",
  "centre.notFoundBody": "Bu markazni topa olmadik.",
  "centre.errorTitle": "Markazni yuklab bo'lmadi",

  "notFound.title": "Sahifa topilmadi",
  "notFound.body": "Bu sahifa hali mavjud emas.",
  "notFound.back": "Bosh sahifaga qaytish",
};

export const dictionaries: Record<Locale, Record<TKey, string>> = { en, uz };

export type Translate = (key: TKey, vars?: Record<string, string | number>) => string;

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
