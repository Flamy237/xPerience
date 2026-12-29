import { test } from "node:test";
import assert from "node:assert/strict";
import {
  applyDiscount,
  evaluateCode,
  eventbriteLink,
  normalizeCode,
  utcToZonedInput,
  zonedInputToUtc,
  type PromoCode,
} from "../src/lib/promo.ts";

const base: PromoCode = {
  id: 1, code: "BANZZ10", discountType: "percent", discountValue: 10, tiers: [],
  startsAt: null, endsAt: null, partner: null, active: true, validations: 0, clicks: 0,
};

test("normalise les codes", () => {
  assert.equal(normalizeCode("  banzz10 "), "BANZZ10");
  assert.equal(normalizeCode("a"), null);
  assert.equal(normalizeCode("bad code!"), null);
  assert.equal(normalizeCode(42), null);
});

test("exemple du cahier : 10 % sur 20 $ donne 18 $", () => {
  assert.deepEqual(applyDiscount(20, "percent", 10), { original: 20, discount: 2, final: 18 });
});

test("le prix ne descend jamais sous 0", () => {
  assert.deepEqual(applyDiscount(10, "fixed", 25), { original: 10, discount: 10, final: 0 });
});

test("refus : inconnu, désactivé, pas commencé, expiré, mauvais tarif", () => {
  const now = new Date("2026-12-31T12:00:00Z");
  assert.equal((evaluateCode(null, "regular", 20, now) as { error: string }).error, "unknown");
  assert.equal((evaluateCode({ ...base, active: false }, "regular", 20, now) as { error: string }).error, "disabled");
  assert.equal((evaluateCode({ ...base, startsAt: new Date("2027-01-01T00:00:00Z") }, "regular", 20, now) as { error: string }).error, "not_started");
  assert.equal((evaluateCode({ ...base, endsAt: new Date("2026-12-30T00:00:00Z") }, "regular", 20, now) as { error: string }).error, "expired");
  assert.equal((evaluateCode({ ...base, tiers: ["presale"] }, "regular", 20, now) as { error: string }).error, "wrong_tier");
  assert.equal(evaluateCode({ ...base, tiers: ["regular"] }, "regular", 20, now).ok, true);
});

test("heure d'Ottawa <-> UTC (hiver, UTC-5)", () => {
  const d = zonedInputToUtc("2027-01-01T20:00");
  assert.equal(d?.toISOString(), "2027-01-02T01:00:00.000Z");
  assert.equal(utcToZonedInput(d!), "2027-01-01T20:00");
});

test("heure d'Ottawa <-> UTC (été, UTC-4)", () => {
  const d = zonedInputToUtc("2026-07-01T12:30");
  assert.equal(d?.toISOString(), "2026-07-01T16:30:00.000Z");
});

test("lien Eventbrite avec le code", () => {
  assert.equal(
    eventbriteLink("https://www.eventbrite.ca/e/takeover-123?aff=ig", "BANZZ10"),
    "https://www.eventbrite.ca/e/takeover-123?aff=ig&discount=BANZZ10",
  );
});
