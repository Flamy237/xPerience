import { test } from "node:test";
import assert from "node:assert/strict";
import { applyDiscount, findRule, normalizeCode, parsePromoCodes } from "../src/lib/promo.ts";

test("normalise les codes", () => {
  assert.equal(normalizeCode("  takeover2027 "), "TAKEOVER2027");
  assert.equal(normalizeCode("a"), null);
  assert.equal(normalizeCode("bad code!"), null);
});

test("10 % sur 20 $ donne 18 $", () => {
  assert.deepEqual(applyDiscount(20, "percent", 10), { original: 20, discount: 2, final: 18 });
});

test("le prix ne descend jamais sous 0", () => {
  assert.deepEqual(applyDiscount(10, "fixed", 25), { original: 10, discount: 10, final: 0 });
});

test("lit la liste des codes et ignore les entrées fausses", () => {
  const rules = parsePromoCodes("takeover2027:10%, BANZZ:5$, bad, X:200%, ZERO:0%");
  assert.deepEqual(rules, [
    { code: "TAKEOVER2027", type: "percent", value: 10 },
    { code: "BANZZ", type: "fixed", value: 5 },
  ]);
  assert.equal(findRule(rules, "BANZZ")?.value, 5);
  assert.equal(findRule(rules, "NOPE"), null);
});
