import { NextResponse } from "next/server";
import { countValidation, findCode, getSettings, hitLimit } from "@/lib/data";
import { evaluateCode, isTierId, normalizeCode, PROMO_MESSAGES } from "@/lib/promo";
import { clientKey } from "@/lib/request";

// Vérifie un code promo côté serveur. Limité à 10 essais par tranche de 10 minutes et par visiteur.
export async function POST(req: Request) {
  const key = await clientKey("promo");
  if (!(await hitLimit(key, 10, 600))) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Please wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => null)) as { code?: unknown; tier?: unknown } | null;
  const code = normalizeCode(body?.code);
  const tier = body?.tier;
  if (!code) return NextResponse.json({ ok: false, message: PROMO_MESSAGES.invalid }, { status: 400 });
  if (!isTierId(tier)) return NextResponse.json({ ok: false, message: "Please choose a ticket first." }, { status: 400 });

  const settings = await getSettings();
  if (settings.tiers[tier].status !== "on_sale") {
    return NextResponse.json({ ok: false, message: "This ticket isn't on sale." }, { status: 400 });
  }

  const promo = await findCode(code);
  const result = evaluateCode(promo, tier, settings.tiers[tier].price);
  if (result.ok && promo) await countValidation(promo.id);

  const { ok } = result;
  return NextResponse.json(ok ? result : { ok, message: result.message });
}
