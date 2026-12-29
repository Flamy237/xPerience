import { NextResponse } from "next/server";
import { countClick, findCode, getSettings } from "@/lib/data";
import { evaluateCode, eventbriteLink, isTierId, normalizeCode } from "@/lib/promo";

// Compte le clic puis redirige vers Eventbrite, avec le code s'il est valable.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const settings = await getSettings();
  const tier = url.searchParams.get("tier");
  const code = normalizeCode(url.searchParams.get("code"));

  let validCode: string | null = null;
  let promoId: number | null = null;
  if (code && isTierId(tier)) {
    const promo = await findCode(code);
    const result = evaluateCode(promo, tier, settings.tiers[tier].price);
    if (result.ok && promo) {
      validCode = promo.code;
      promoId = promo.id;
    }
  }

  await countClick(promoId);
  return NextResponse.redirect(eventbriteLink(settings.eventbriteUrl, validCode), 302);
}
