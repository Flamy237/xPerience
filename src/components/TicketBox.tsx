"use client";

import { useState } from "react";

export type TierView = { id: string; label: string; price: number; status: "on_sale" | "sold_out" | "soon" };

type Result =
  | { ok: true; code: string; original: number; discount: number; final: number }
  | { ok: false; message: string };

const STATUS_LABEL = { on_sale: "On sale", sold_out: "Sold out", soon: "Coming soon" } as const;

export default function TicketBox({
  tiers,
  currency,
  initialCode,
}: {
  tiers: TierView[];
  currency: string;
  initialCode: string;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-CA", { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const onSale = tiers.filter((t) => t.status === "on_sale");
  const [tier, setTier] = useState(onSale[0]?.id ?? "");
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  const selected = tiers.find((t) => t.id === tier);
  const applied = result?.ok ? result : null;

  async function apply(e?: React.FormEvent) {
    e?.preventDefault();
    if (!code.trim() || !tier) return;
    setLoading(true);
    try {
      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, tier }),
      });
      setResult((await res.json()) as Result);
    } catch {
      setResult({ ok: false, message: "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  function chooseTier(id: string) {
    setTier(id);
    setResult(null); // le code doit être revérifié pour le nouveau tarif
  }

  const goHref = `/go?tier=${encodeURIComponent(tier)}${applied ? `&code=${encodeURIComponent(applied.code)}` : ""}`;

  return (
    <div className="panel bg-cream p-5 text-navy sm:p-8">
      <fieldset>
        <legend className="mb-3 text-sm font-bold uppercase tracking-widest">1. Choose your ticket</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {tiers.map((t) => {
            const disabled = t.status !== "on_sale";
            const active = t.id === tier;
            return (
              <label
                key={t.id}
                className={`relative flex cursor-pointer flex-col items-center border-3 border-navy p-4 text-center transition ${
                  active ? "bg-lime shadow-[4px_4px_0_var(--color-navy)]" : "bg-white"
                } ${disabled ? "cursor-not-allowed opacity-50" : "hover:-translate-y-0.5"}`}
              >
                <input
                  type="radio"
                  name="tier"
                  value={t.id}
                  checked={active}
                  disabled={disabled}
                  onChange={() => chooseTier(t.id)}
                  className="sr-only"
                />
                <span className="font-display text-2xl uppercase">{t.label}</span>
                <span className={`font-display text-4xl ${disabled ? "line-through" : ""}`}>{fmt(t.price)}</span>
                <span className="mt-1 text-xs font-bold uppercase tracking-wider">{STATUS_LABEL[t.status]}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {onSale.length === 0 ? (
        <p className="mt-6 font-bold">No tickets are on sale right now. Check back soon or follow us for updates.</p>
      ) : (
        <>
          <form onSubmit={apply} className="mt-6">
            <label htmlFor="promo" className="mb-2 block text-sm font-bold uppercase tracking-widest">
              2. Got a promo code?
            </label>
            <div className="flex gap-2">
              <input
                id="promo"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setResult(null);
                }}
                placeholder="ENTER CODE"
                autoCapitalize="characters"
                autoComplete="off"
                maxLength={40}
                className="min-w-0 flex-1 border-3 border-navy bg-white px-3 py-2 font-bold uppercase tracking-wider outline-none focus:bg-lime/30"
              />
              <button
                type="submit"
                disabled={loading || !code.trim()}
                className="border-3 border-navy bg-navy px-4 font-bold uppercase text-white disabled:opacity-50"
              >
                {loading ? "…" : "Apply"}
              </button>
            </div>
            <div aria-live="polite" className="min-h-6">
              {result && !result.ok && <p className="mt-2 font-bold text-poster-red">{result.message}</p>}
              {applied && (
                <p className="mt-2 font-bold text-green-700">Code {applied.code} applied!</p>
              )}
            </div>
          </form>

          <div className="mt-4 flex flex-col items-start justify-between gap-4 border-t-3 border-dashed border-navy pt-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-bold uppercase tracking-widest">Your price</div>
              {applied ? (
                <div className="flex items-baseline gap-3">
                  <span className="text-xl line-through opacity-60">{fmt(applied.original)}</span>
                  <span className="font-bold text-green-700">−{fmt(applied.discount)}</span>
                  <span className="font-display text-5xl">{fmt(applied.final)}</span>
                </div>
              ) : (
                <div className="font-display text-5xl">{selected ? fmt(selected.price) : "—"}</div>
              )}
              <div className="text-xs opacity-70">Plus Eventbrite fees. Payment is handled securely by Eventbrite.</div>
            </div>
            <a href={goHref} className="btn-ticket w-full sm:w-auto" aria-disabled={!tier}>
              Get tickets →
            </a>
          </div>
        </>
      )}
    </div>
  );
}
