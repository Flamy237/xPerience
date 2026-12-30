import { NextResponse } from "next/server";
import { findRule, normalizeCode, parsePromoCodes } from "@/lib/promo";

// Vérifie un code promo côté serveur. Les codes sont dans la variable PROMO_CODES
// (ex. "TAKEOVER2027:10%,BANZZ:5$"), donc rien n'est visible dans le code de la page.

// Code de démo utilisé seulement si PROMO_CODES n'est pas définie.
const DEFAULT_CODES = "TAKEOVER2027:10%";

// Limite simple : 10 essais par minute par adresse IP, par instance du serveur.
const hits = new Map<string, { n: number; at: number }>();
function allowed(ip: string): boolean {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || now - h.at > 60_000) {
    hits.set(ip, { n: 1, at: now });
    if (hits.size > 5000) hits.clear();
    return true;
  }
  h.n += 1;
  return h.n <= 10;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!allowed(ip)) {
    return NextResponse.json({ ok: false, message: "Too many attempts. Please wait a minute." }, { status: 429 });
  }
  const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
  const code = normalizeCode(body?.code);
  if (!code) return NextResponse.json({ ok: false, message: "Please enter a valid code." }, { status: 400 });

  const rule = findRule(parsePromoCodes(process.env.PROMO_CODES ?? DEFAULT_CODES), code);
  if (!rule) return NextResponse.json({ ok: false, message: "This code doesn't exist." });
  return NextResponse.json({ ok: true, code: rule.code, type: rule.type, value: rule.value });
}
