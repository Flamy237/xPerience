// Logique pure des codes promo et des fuseaux horaires (sans accès à la base),
// pour pouvoir la tester facilement.

export const TIER_IDS = ["presale", "early", "regular"] as const;
export type TierId = (typeof TIER_IDS)[number];
export type TierStatus = "on_sale" | "sold_out" | "soon";

export const TIER_LABELS: Record<TierId, string> = {
  presale: "Presale",
  early: "Early bird",
  regular: "Regular",
};

export const EVENT_TZ = "America/Toronto"; // Ottawa

export type PromoCode = {
  id: number;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  tiers: TierId[]; // vide = tous
  startsAt: Date | null;
  endsAt: Date | null;
  partner: string | null;
  active: boolean;
  validations: number;
  clicks: number;
};

export type PromoError = "invalid" | "unknown" | "disabled" | "not_started" | "expired" | "wrong_tier";

export const PROMO_MESSAGES: Record<PromoError, string> = {
  invalid: "Please enter a valid code.",
  unknown: "This code doesn't exist.",
  disabled: "This code is no longer active.",
  not_started: "This code isn't active yet.",
  expired: "This code has expired.",
  wrong_tier: "This code isn't valid for the selected ticket.",
};

export function isTierId(v: unknown): v is TierId {
  return typeof v === "string" && (TIER_IDS as readonly string[]).includes(v);
}

/** Met le code en majuscules, sans espaces. Renvoie null si le format est invalide. */
export function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{2,40}$/.test(code)) return null;
  return code;
}

/** Arrondi au cent. */
function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function applyDiscount(price: number, type: "percent" | "fixed", value: number) {
  const raw = type === "percent" ? price * (value / 100) : value;
  const discount = round2(Math.min(price, Math.max(0, raw)));
  return { original: round2(price), discount, final: round2(Math.max(0, price - discount)) };
}

export type Evaluation =
  | { ok: true; code: string; original: number; discount: number; final: number }
  | { ok: false; error: PromoError; message: string };

/** Vérifie un code déjà trouvé (ou non) en base, pour un tarif et un prix donnés. */
export function evaluateCode(
  promo: PromoCode | null,
  tier: TierId,
  price: number,
  now: Date = new Date(),
): Evaluation {
  const fail = (error: PromoError): Evaluation => ({ ok: false, error, message: PROMO_MESSAGES[error] });
  if (!promo) return fail("unknown");
  if (!promo.active) return fail("disabled");
  if (promo.startsAt && now < promo.startsAt) return fail("not_started");
  if (promo.endsAt && now > promo.endsAt) return fail("expired");
  if (promo.tiers.length > 0 && !promo.tiers.includes(tier)) return fail("wrong_tier");
  return { ok: true, code: promo.code, ...applyDiscount(price, promo.discountType, promo.discountValue) };
}

/** Décalage (ms) du fuseau `tz` par rapport à UTC à l'instant `date`. */
function tzOffsetMs(date: Date, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** "2026-12-31T23:00" (heure d'Ottawa) -> Date UTC. Renvoie null si vide ou invalide. */
export function zonedInputToUtc(value: string | null | undefined, tz: string = EVENT_TZ): Date | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let utc = guess - tzOffsetMs(new Date(guess), tz);
  utc = guess - tzOffsetMs(new Date(utc), tz); // corrige les changements d'heure
  return new Date(utc);
}

/** Date UTC -> "2026-12-31T23:00" en heure d'Ottawa (pour un champ datetime-local). */
export function utcToZonedInput(date: Date | null, tz: string = EVENT_TZ): string {
  if (!date) return "";
  const local = new Date(date.getTime() + tzOffsetMs(date, tz));
  return local.toISOString().slice(0, 16);
}

/** Ajoute le code au lien Eventbrite (paramètre « discount » reconnu par Eventbrite). */
export function eventbriteLink(baseUrl: string, code: string | null): string {
  try {
    const url = new URL(baseUrl);
    if (code) url.searchParams.set("discount", code);
    return url.toString();
  } catch {
    return baseUrl;
  }
}
