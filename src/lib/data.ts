import "server-only";
import { sql } from "./db";
import { TIER_IDS, type PromoCode, type TierId, type TierStatus } from "./promo";

export type Settings = {
  currency: string;
  eventbriteUrl: string;
  tiers: Record<TierId, { price: number; status: TierStatus }>;
};

const DEFAULT_SETTINGS: Settings = {
  currency: "CAD",
  eventbriteUrl: "https://www.eventbrite.ca/",
  tiers: {
    presale: { price: 10, status: "sold_out" },
    early: { price: 15, status: "on_sale" },
    regular: { price: 20, status: "soon" },
  },
};

export async function getSettings(): Promise<Settings> {
  const rows = await sql<{ data: Settings }[]>`SELECT data FROM settings WHERE id = 1`;
  const data = rows[0]?.data;
  if (!data) return DEFAULT_SETTINGS;
  // Complète avec les valeurs par défaut si un champ manque.
  const tiers = { ...DEFAULT_SETTINGS.tiers };
  for (const id of TIER_IDS) if (data.tiers?.[id]) tiers[id] = data.tiers[id];
  return { ...DEFAULT_SETTINGS, ...data, tiers };
}

export async function saveSettings(settings: Settings) {
  await sql`
    INSERT INTO settings (id, data, updated_at) VALUES (1, ${sql.json(settings as never)}, now())
    ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = now()`;
}

type Row = {
  id: number;
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: string;
  tiers: string[];
  starts_at: Date | null;
  ends_at: Date | null;
  partner: string | null;
  active: boolean;
  validations: number;
  clicks: number;
};

function toPromo(r: Row): PromoCode {
  return {
    id: r.id,
    code: r.code,
    discountType: r.discount_type,
    discountValue: Number(r.discount_value),
    tiers: r.tiers as TierId[],
    startsAt: r.starts_at,
    endsAt: r.ends_at,
    partner: r.partner,
    active: r.active,
    validations: r.validations,
    clicks: r.clicks,
  };
}

export async function findCode(code: string): Promise<PromoCode | null> {
  const rows = await sql<Row[]>`SELECT * FROM promo_codes WHERE code = ${code}`;
  return rows[0] ? toPromo(rows[0]) : null;
}

export async function getCode(id: number): Promise<PromoCode | null> {
  const rows = await sql<Row[]>`SELECT * FROM promo_codes WHERE id = ${id}`;
  return rows[0] ? toPromo(rows[0]) : null;
}

export async function listCodes(): Promise<PromoCode[]> {
  const rows = await sql<Row[]>`SELECT * FROM promo_codes ORDER BY created_at DESC`;
  return rows.map(toPromo);
}

export type CodeInput = Omit<PromoCode, "id" | "validations" | "clicks">;

export async function createCode(c: CodeInput) {
  await sql`
    INSERT INTO promo_codes (code, discount_type, discount_value, tiers, starts_at, ends_at, partner, active)
    VALUES (${c.code}, ${c.discountType}, ${c.discountValue}, ${c.tiers}, ${c.startsAt}, ${c.endsAt}, ${c.partner}, ${c.active})`;
}

export async function updateCode(id: number, c: CodeInput) {
  await sql`
    UPDATE promo_codes SET
      code = ${c.code}, discount_type = ${c.discountType}, discount_value = ${c.discountValue},
      tiers = ${c.tiers}, starts_at = ${c.startsAt}, ends_at = ${c.endsAt},
      partner = ${c.partner}, active = ${c.active}, updated_at = now()
    WHERE id = ${id}`;
}

export async function setCodeActive(id: number, active: boolean) {
  await sql`UPDATE promo_codes SET active = ${active}, updated_at = now() WHERE id = ${id}`;
}

export async function deleteCode(id: number) {
  await sql`DELETE FROM promo_codes WHERE id = ${id}`;
}

export async function countValidation(id: number) {
  await sql`UPDATE promo_codes SET validations = validations + 1 WHERE id = ${id}`;
}

export async function countClick(promoId: number | null) {
  await sql`
    INSERT INTO counters (key, value) VALUES ('ticket_clicks', 1)
    ON CONFLICT (key) DO UPDATE SET value = counters.value + 1`;
  if (promoId) await sql`UPDATE promo_codes SET clicks = clicks + 1 WHERE id = ${promoId}`;
}

export async function getTotalClicks(): Promise<number> {
  const rows = await sql<{ value: number }[]>`SELECT value FROM counters WHERE key = 'ticket_clicks'`;
  return rows[0]?.value ?? 0;
}

/**
 * Compte un essai pour `key` dans une fenêtre de `windowSec` secondes.
 * Renvoie true si l'essai est autorisé, false si la limite est atteinte.
 */
export async function hitLimit(key: string, max: number, windowSec: number): Promise<boolean> {
  const windowStart = new Date(Math.floor(Date.now() / (windowSec * 1000)) * windowSec * 1000);
  const rows = await sql<{ count: number }[]>`
    INSERT INTO attempts (key, window_start, count) VALUES (${key}, ${windowStart}, 1)
    ON CONFLICT (key, window_start) DO UPDATE SET count = attempts.count + 1
    RETURNING count`;
  // Nettoyage léger des anciennes fenêtres.
  if (Math.random() < 0.05) await sql`DELETE FROM attempts WHERE window_start < now() - interval '1 day'`;
  return (rows[0]?.count ?? 0) <= max;
}
