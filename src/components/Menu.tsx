"use client";

import { useState } from "react";
import type { Item } from "@/content/event";
import { applyDiscount } from "@/lib/promo";

type Applied = { code: string; type: "percent" | "fixed"; value: number };
type ProductKind = "glass" | "bottle";

function discounted(price: number, a: Applied | null) {
  if (!a) return price;
  return applyDiscount(price, a.type, a.value).final;
}

export default function Menu({
  items,
  currency,
  initialCode,
  paymentEnabled,
}: {
  items: Item[];
  currency: string;
  initialCode: string;
  paymentEnabled: boolean;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-CA", { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const [code, setCode] = useState(initialCode);
  const [applied, setApplied] = useState<Applied | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const selectedItems = items.flatMap((item) =>
    ([
      ["glass", item.glass],
      ["bottle", item.bottle],
    ] as const).flatMap(([kind, price]) => {
      const quantity = quantities[`${item.id}:${kind}`] ?? 0;
      return price !== null && quantity > 0 ? [{ item, kind, price, quantity }] : [];
    }),
  );
  const subtotal = selectedItems.reduce((sum, selection) => sum + selection.price * selection.quantity, 0);
  const discountTotal = applied
    ? selectedItems.reduce(
        (sum, selection) => sum + applyDiscount(selection.price, applied.type, applied.value).discount * selection.quantity,
        0,
      )
    : 0;
  const finalTotal = Math.max(0, subtotal - discountTotal);

  async function apply(e?: React.FormEvent) {
    e?.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (data.ok) setApplied({ code: data.code, type: data.type, value: data.value });
      else {
        setApplied(null);
        setError(data.message);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const label = applied ? (applied.type === "percent" ? `${applied.value}% off` : `${fmt(applied.value)} off`) : "";
  function updateQuantity(itemId: string, kind: ProductKind, change: number) {
    const key = `${itemId}:${kind}`;
    setQuantities((current) => {
      const quantity = Math.max(0, (current[key] ?? 0) + change);
      return { ...current, [key]: quantity };
    });
  }

  return (
    <div>
      {!paymentEnabled && (
        <div className="preorder-notice mb-4 flex items-center gap-3 px-4 py-3 text-sm text-navy">
          <span className="h-2.5 w-2.5 flex-none rounded-full bg-poster-red" aria-hidden="true" />
          <p><strong className="uppercase tracking-wider">Pre-orders opening soon</strong> · Final menu and online checkout are being prepared.</p>
        </div>
      )}

      {/* Code promo */}
      <form onSubmit={apply} className="promo-panel reveal-on-scroll p-4 text-navy sm:p-5">
        <label htmlFor="promo" className="block font-display text-2xl uppercase">
          Got a promo code?
        </label>
        <p className="mt-1 text-sm text-navy/70">
          Enter your promoter&apos;s code to see your discount.
        </p>
        <div className="mt-3 flex gap-2">
          <input
            id="promo"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
              setApplied(null);
            }}
            placeholder="ENTER CODE"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={40}
            className="min-w-0 flex-1 rounded-md border border-navy/20 bg-white px-3 py-2 font-semibold uppercase tracking-wider outline-none focus:border-poster-red focus:ring-2 focus:ring-poster-red/20"
          />
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="rounded-md bg-navy px-5 py-2 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-poster-red disabled:opacity-50"
          >
            {loading ? "…" : "Apply"}
          </button>
        </div>
        <div aria-live="polite" className="min-h-6">
          {error && <p className="mt-2 font-bold text-poster-red">{error}</p>}
          {applied && (
            <p key={`${applied.code}-${applied.value}`} className="promo-feedback mt-2 font-bold">
              Code {applied.code} applied: {label}.
            </p>
          )}
        </div>
      </form>

      {/* Carte */}
      <ul className="menu-grid mt-5 grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="menu-card reveal-on-scroll flex flex-col bg-white p-5 text-navy">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold leading-snug tracking-tight">{item.name}</h3>
                <p className="mt-1 text-sm text-navy/65">{item.note}</p>
              </div>
              {item.glass === null && (
                <span className="shrink-0 rounded-full bg-sand px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-navy/65">
                  Bottle only
                </span>
              )}
            </div>
            <div className="mt-4 divide-y divide-navy/10 border-t border-navy/10">
              {(
                [
                  ["glass", item.glass],
                  ["bottle", item.bottle],
                ] as const
              ).map(([kind, price]) =>
                price === null ? null : (
                  <div key={kind} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-navy/55">
                        {kind === "glass" ? "Glass" : "Bottle"}
                      </span>
                      <span className="flex items-baseline gap-2">
                        {applied && <span className="text-xs text-navy/45 line-through">{fmt(price)}</span>}
                        <span className="text-xl font-bold">{fmt(discounted(price, applied))}</span>
                      </span>
                    </div>
                    <div className="quantity-stepper flex items-center gap-1 rounded-full border border-navy/15 bg-cream p-1">
                      <button
                        type="button"
                        aria-label={`Remove one ${item.name} ${kind}`}
                        onClick={() => updateQuantity(item.id, kind, -1)}
                        disabled={(quantities[`${item.id}:${kind}`] ?? 0) === 0}
                        className="h-9 w-9 rounded-full text-lg font-medium text-navy/60 transition-colors hover:bg-white disabled:opacity-30"
                      >
                        −
                      </button>
                      <output key={quantities[`${item.id}:${kind}`] ?? 0} aria-label={`${item.name} ${kind} quantity`} className="quantity-value min-w-6 text-center text-sm font-semibold tabular-nums">
                        {quantities[`${item.id}:${kind}`] ?? 0}
                      </output>
                      <button
                        type="button"
                        aria-label={`Add one ${item.name} ${kind}`}
                        onClick={() => updateQuantity(item.id, kind, 1)}
                        className="h-9 w-9 rounded-full bg-navy text-lg font-medium text-white transition-colors hover:bg-poster-red"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ),
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-navy/60">Menu and prices are subject to final confirmation. Taxes will be shown before payment. Please drink responsibly.</p>

      {selectedItems.length > 0 && (
        <section aria-labelledby="order-summary-title" className="order-summary-enter mt-8 rounded-xl border border-navy/10 bg-white p-5 text-navy shadow-[0_12px_30px_rgb(11_27_63_/_7%)] sm:p-6">
          <div className="flex items-center justify-between gap-3 border-b border-navy/10 pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-poster-red">Your selection</p>
              <h3 id="order-summary-title" className="mt-1 text-xl font-bold">Order summary</h3>
            </div>
            <span className="rounded-full bg-sand px-3 py-1 text-xs font-semibold tabular-nums">
              {selectedItems.reduce((sum, selection) => sum + selection.quantity, 0)} items
            </span>
          </div>
          <ul className="mt-3 space-y-2">
            {selectedItems.map(({ item, kind, price, quantity }) => (
              <li key={`${item.id}:${kind}`} className="flex justify-between gap-4 py-1 text-sm">
                <span className="text-navy/75">{item.name} · {kind} × {quantity}</span>
                <span className="font-semibold">{fmt(discounted(price, applied) * quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="ml-auto mt-3 grid max-w-sm grid-cols-2 gap-x-8 gap-y-2 border-t border-navy/10 pt-3 text-right text-sm">
            <dt className="text-navy/60">Subtotal</dt><dd>{fmt(subtotal)}</dd>
            {applied && <><dt className="text-navy/60">Promo · {label}</dt><dd className="text-poster-red">−{fmt(discountTotal)}</dd></>}
            <dt className="pt-1 font-bold">Estimated total</dt><dd className="pt-1 text-lg font-bold">{fmt(finalTotal)}</dd>
          </dl>
          <p className="mt-2 text-xs text-navy/55">Final total, including applicable taxes, is confirmed at checkout.</p>
          <button
            type="button"
            disabled={!paymentEnabled}
            className="mt-5 w-full rounded-md bg-navy px-5 py-3 text-sm font-bold uppercase tracking-wider text-white transition-colors enabled:hover:bg-poster-red disabled:cursor-not-allowed disabled:bg-navy/35 sm:w-auto"
          >
            {paymentEnabled ? "Continue to secure checkout" : "Online checkout opening soon"}
          </button>
        </section>
      )}
    </div>
  );
}
