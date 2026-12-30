// Logique pure des codes promo (sans base de données), facile à tester.

export type PromoRule = { code: string; type: "percent" | "fixed"; value: number };

/** Met le code en majuscules, sans espaces. Renvoie null si le format est invalide. */
export function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const code = raw.trim().toUpperCase();
  if (!/^[A-Z0-9_-]{2,40}$/.test(code)) return null;
  return code;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Applique une réduction ; le prix ne descend jamais sous 0. */
export function applyDiscount(price: number, type: "percent" | "fixed", value: number) {
  const raw = type === "percent" ? price * (value / 100) : value;
  const discount = round2(Math.min(price, Math.max(0, raw)));
  return { original: round2(price), discount, final: round2(Math.max(0, price - discount)) };
}

/**
 * Lit la liste des codes, au format "TAKEOVER2027:10%,BANZZ:5$".
 * « % » = pourcentage, « $ » = montant fixe. Les entrées mal formées sont ignorées.
 */
export function parsePromoCodes(raw: string | undefined): PromoRule[] {
  if (!raw) return [];
  const rules: PromoRule[] = [];
  for (const part of raw.split(",")) {
    const m = /^\s*([A-Za-z0-9_-]{2,40})\s*:\s*(\d+(?:\.\d+)?)\s*(%|\$)\s*$/.exec(part);
    if (!m) continue;
    const value = Number(m[2]);
    if (value <= 0 || (m[3] === "%" && value > 100)) continue;
    rules.push({ code: m[1].toUpperCase(), type: m[3] === "%" ? "percent" : "fixed", value });
  }
  return rules;
}

export function findRule(rules: PromoRule[], code: string): PromoRule | null {
  return rules.find((r) => r.code === code) ?? null;
}
