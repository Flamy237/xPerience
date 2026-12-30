"use client";

import { useState } from "react";
import type { Item } from "@/content/event";

type Applied = { code: string; type: "percent" | "fixed"; value: number };

function discounted(price: number, a: Applied | null) {
  if (!a) return price;
  const off = a.type === "percent" ? price * (a.value / 100) : a.value;
  return Math.max(0, Math.round((price - off) * 100) / 100);
}

export default function Menu({
  items,
  currency,
  featuredCode,
  initialCode,
  paymentEnabled,
}: {
  items: Item[];
  currency: string;
  featuredCode: string;
  initialCode: string;
  paymentEnabled: boolean;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-CA", { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const [code, setCode] = useState(initialCode);
  const [applied, setApplied] = useState<Applied | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

  return (
    <div>
      {/* Code promo */}
      <form onSubmit={apply} className="panel bg-lime p-5 text-navy sm:p-6">
        <label htmlFor="promo" className="block font-display text-3xl uppercase">
          Use code <span className="bg-navy px-2 text-lime">{featuredCode}</span>
        </label>
        <p className="mt-1 font-semibold">Pre-order now with a promo code and save on your night.</p>
        <div className="mt-4 flex gap-2">
          <input
            id="promo"
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setError("");
            }}
            placeholder="ENTER CODE"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={40}
            className="min-w-0 flex-1 border-3 border-navy bg-white px-3 py-2 font-bold uppercase tracking-wider outline-none"
          />
          <button
            type="submit"
            disabled={loading || !code.trim()}
            className="border-3 border-navy bg-navy px-5 font-bold uppercase text-white disabled:opacity-50"
          >
            {loading ? "…" : "Apply"}
          </button>
        </div>
        <div aria-live="polite" className="min-h-6">
          {error && <p className="mt-2 font-bold text-poster-red">{error}</p>}
          {applied && (
            <p className="mt-2 font-bold">
              Code {applied.code} applied: {label} on every glass and bottle.
            </p>
          )}
        </div>
      </form>

      {!paymentEnabled && (
        <p className="mt-6 border-3 border-dashed border-white p-3 text-center font-bold uppercase tracking-wider">
          Online pre-orders open very soon. Check back shortly!
        </p>
      )}

      {/* Carte */}
      <ul className="mt-6 grid gap-5 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="panel flex flex-col bg-cream p-5 text-navy">
            <h3 className="font-display text-2xl uppercase leading-tight">{item.name}</h3>
            <p className="mt-1 text-sm">{item.note}</p>
            <div className="mt-4 grid flex-1 grid-cols-2 gap-3">
              {(
                [
                  ["Glass", item.glass],
                  ["Bottle", item.bottle],
                ] as const
              ).map(([kind, price]) =>
                price === null ? (
                  <div key={kind} className="flex items-center justify-center border-3 border-dashed border-navy/30 p-3 text-center text-sm font-bold uppercase opacity-60">
                    Bottle only
                  </div>
                ) : (
                  <div key={kind} className="flex flex-col border-3 border-navy bg-white p-3">
                    <span className="text-xs font-bold uppercase tracking-widest">{kind}</span>
                    <span className="flex items-baseline gap-2">
                      {applied && <span className="text-sm line-through opacity-50">{fmt(price)}</span>}
                      <span className="font-display text-3xl">{fmt(discounted(price, applied))}</span>
                    </span>
                    <button
                      type="button"
                      disabled={!paymentEnabled}
                      className="mt-2 border-2 border-navy bg-navy px-2 py-1 text-sm font-bold uppercase text-white disabled:cursor-not-allowed disabled:bg-white disabled:text-navy disabled:opacity-60"
                    >
                      {paymentEnabled ? "Pre-order" : "Coming soon"}
                    </button>
                  </div>
                ),
              )}
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-white/80">Example menu and prices, taxes included. Final menu coming soon. Please drink responsibly.</p>
    </div>
  );
}
