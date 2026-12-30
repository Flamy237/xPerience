"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { PHOTOS } from "@/content/bottles";
import type { Item } from "@/content/event";
import { applyDiscount } from "@/lib/promo";

type Applied = { code: string; type: "percent" | "fixed"; value: number };
type ProductKind = "glass" | "bottle";
type Contact = { email: string | null; whatsapp: string | null };

async function checkCode(code: string): Promise<{ applied: Applied | null; error: string }> {
  try {
    const res = await fetch("/api/promo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const data = await res.json();
    if (data.ok) return { applied: { code: data.code, type: data.type, value: data.value }, error: "" };
    return { applied: null, error: data.message };
  } catch {
    return { applied: null, error: "Something went wrong. Please try again." };
  }
}

function discounted(price: number, a: Applied | null) {
  if (!a) return price;
  return applyDiscount(price, a.type, a.value).final;
}

export default function Menu({
  items,
  currency,
  initialCode,
  paymentEnabled,
  contact,
}: {
  items: Item[];
  currency: string;
  initialCode: string;
  paymentEnabled: boolean;
  contact: Contact;
}) {
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-CA", { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const [code, setCode] = useState(initialCode);
  const [applied, setApplied] = useState<Applied | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(initialCode !== "");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [summaryReached, setSummaryReached] = useState(false);
  const summaryRef = useRef<HTMLElement>(null);
  const latestCheck = useRef(0); // ignore la réponse d'un code modifié entre-temps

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

  const itemCount = selectedItems.reduce((sum, selection) => sum + selection.quantity, 0);
  const countLabel = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  const hasItems = itemCount > 0;

  const runCheck = useCallback(async (value: string) => {
    const check = ++latestCheck.current;
    const result = await checkCode(value);
    if (check !== latestCheck.current) return;
    setApplied(result.applied);
    setError(result.error);
    setLoading(false);
  }, []);

  function apply(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    void runCheck(code);
  }

  // Lien partagé (?code=...) : le code est vérifié et appliqué dès l'arrivée.
  useEffect(() => {
    if (initialCode) void runCheck(initialCode);
  }, [initialCode, runCheck]);

  // La barre du panier s'efface dès que le récapitulatif est à l'écran ou déjà dépassé.
  useEffect(() => {
    const summary = summaryRef.current;
    if (!hasItems || !summary) return;
    const observer = new IntersectionObserver(([entry]) => setSummaryReached(entry.isIntersecting), {
      rootMargin: "100000px 0px -80px 0px",
    });
    observer.observe(summary);
    return () => observer.disconnect();
  }, [hasItems]);

  const label = applied ? (applied.type === "percent" ? `${applied.value}% off` : `${fmt(applied.value)} off each item`) : "";
  const requestText = [
    "Hi! I would like to reserve for The 2027 Take Over:",
    ...selectedItems.map(({ item, kind, quantity }) => `- ${quantity} x ${item.name} (${kind})`),
    ...(applied ? [`Promo code: ${applied.code}`] : []),
    `Estimated total before tax: ${fmt(finalTotal)}`,
  ].join("\n");
  function updateQuantity(itemId: string, kind: ProductKind, change: number) {
    const key = `${itemId}:${kind}`;
    setQuantities((current) => {
      const quantity = Math.max(0, (current[key] ?? 0) + change);
      return { ...current, [key]: quantity };
    });
  }

  // La bouteille se soulève légèrement quand on l'ajoute.
  function lift(button: HTMLElement) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    button
      .closest("li")
      ?.querySelector("[data-bottle]")
      ?.animate([{ transform: "none" }, { transform: "translateY(-14px)", offset: 0.4 }, { transform: "none" }], {
        duration: 620,
        easing: "cubic-bezier(0.3, 0, 0.2, 1)",
      });
  }

  return (
    <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_23rem] xl:gap-x-24">
      <div>
        <h2 className="h2">Champagne</h2>
        <p className="mt-4 max-w-xl text-lg text-ink/75">
          {paymentEnabled
            ? "Order by the glass or by the bottle and pick it up at the bar."
            : "Pre-orders open soon. You can already build your order and check your promo code. The final menu is being confirmed."}
        </p>

        <ul className="mt-10 border-b border-line">
          {items.map((item) => {
            const photo = PHOTOS[item.id];
            return (
              <li key={item.id} data-reveal className="product">
                <div className="product-photo">
                  {photo?.scene && (
                    <Image data-bottle src={photo.img} alt={item.name} fill sizes="(min-width: 640px) 260px, 36vw" className="object-cover object-[38%_50%]" />
                  )}
                  {photo && !photo.scene && (
                    <div className="product-bottle">
                      <Image data-bottle src={photo.img} alt={item.name} sizes="(min-width: 640px) 110px, 24vw" className="h-full w-auto max-w-none" />
                    </div>
                  )}
                </div>
                <div className="product-text">
                  <h3 className="font-cond text-[1.7rem] font-semibold leading-[1.05] sm:text-[2.1rem]">{item.name}</h3>
                  <p className="mt-2 text-ink/75 sm:text-lg">{item.note}</p>
                  <div className="mt-5 sm:mt-6">
                    {(
                      [
                        ["glass", item.glass],
                        ["bottle", item.bottle],
                      ] as const
                    ).map(([kind, price]) => {
                      if (price === null) return null;
                      const quantity = quantities[`${item.id}:${kind}`] ?? 0;
                      return (
                        <div key={kind} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 py-1.5">
                          <p className="price">
                            <span className="text-ink/70 sm:w-16">{kind === "glass" ? "Glass" : "Bottle"}</span>
                            {applied && <s className="tabular-nums text-ink/70">{fmt(price)}</s>}
                            <span key={applied?.code ?? "full"} className={`price-now text-xl font-semibold tabular-nums ${applied ? "appear" : ""}`}>
                              {fmt(discounted(price, applied))}
                            </span>
                          </p>
                          <div className={`stepper ${quantity > 0 ? "stepper-on" : ""}`}>
                            <button
                              type="button"
                              aria-label={`Remove one ${item.name} ${kind}`}
                              onClick={() => updateQuantity(item.id, kind, -1)}
                              disabled={quantity === 0}
                            >
                              −
                            </button>
                            <output aria-label={`${item.name} ${kind} quantity`}>
                              <span key={quantity} className="tick inline-block">{quantity}</span>
                            </output>
                            <button
                              type="button"
                              aria-label={`Add one ${item.name} ${kind}`}
                              onClick={(e) => {
                                updateQuantity(item.id, kind, 1);
                                lift(e.currentTarget);
                              }}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 max-w-xl text-ink/75">
          You must be 19 or older to order and collect alcohol. Prices are before tax and subject to final confirmation. Please drink responsibly.
        </p>
      </div>

      {/* Commande : reste à l'écran à côté de la carte sur ordinateur */}
      <section
        ref={summaryRef}
        id="order-summary"
        aria-labelledby="order-summary-title"
        className="scroll-mt-20 self-start bg-surface p-6 sm:p-8 lg:sticky lg:top-24 lg:p-7"
      >
        <h2 id="order-summary-title" className="font-cond text-3xl font-semibold">Your order</h2>
        {hasItems ? (
          <ul className="mt-4">
            {selectedItems.map(({ item, kind, price, quantity }) => (
              <li key={`${item.id}:${kind}`} className="order-line">
                <span className="flex justify-between gap-4 overflow-hidden py-1.5">
                  <span>{quantity} × {item.name}, {kind}</span>
                  <span className="tabular-nums">{fmt(price * quantity)}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-ink/75">Nothing selected yet.</p>
        )}

        <form onSubmit={apply} className="mt-6 border-t border-line pt-5">
          <label htmlFor="promo" className="font-semibold">Promo code</label>
          <div className="mt-2 flex">
            <input
              id="promo"
              value={code}
              onChange={(e) => {
                latestCheck.current += 1;
                setLoading(false);
                setCode(e.target.value);
                setError("");
                setApplied(null);
              }}
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={40}
              className="h-12 min-w-0 flex-1 rounded-l-[3px] border border-r-0 border-ink/45 bg-white px-3.5 text-lg uppercase"
            />
            <button
              type="submit"
              disabled={loading || !code.trim()}
              className="h-12 rounded-r-[3px] bg-ink px-5 font-semibold text-white transition-colors hover:bg-ink/85 disabled:cursor-not-allowed disabled:bg-ink/65"
            >
              {loading ? "Checking" : "Apply"}
            </button>
          </div>
          <div aria-live="polite" className="mt-2 min-h-6">
            {error && <p className="appear font-medium text-red-dark">{error}</p>}
            {applied && <p className="appear font-medium">{applied.code} applied: {label}.</p>}
          </div>
        </form>

        <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1.5 border-t border-line pt-5 tabular-nums">
          {applied && hasItems && (
            <>
              <dt>Subtotal</dt><dd className="text-right">{fmt(subtotal)}</dd>
              <dt>Discount</dt><dd className="text-right">−{fmt(discountTotal)}</dd>
            </>
          )}
          <dt className="self-end text-lg font-semibold">Total before tax</dt>
          <dd className="text-right text-3xl font-semibold"><span key={finalTotal} className="appear inline-block">{fmt(finalTotal)}</span></dd>
        </dl>

        {!paymentEnabled && (contact.whatsapp || contact.email) ? (
          <div className="mt-6 space-y-3">
            {contact.whatsapp && (
              <a href={hasItems ? `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(requestText)}` : undefined} aria-disabled={!hasItems} target="_blank" rel="noopener noreferrer" className="btn w-full">
                Reserve on WhatsApp
              </a>
            )}
            {contact.email && (
              <a href={hasItems ? `mailto:${contact.email}?subject=${encodeURIComponent("Champagne reservation")}&body=${encodeURIComponent(requestText)}` : undefined} aria-disabled={!hasItems} className="btn btn-outline w-full">
                Reserve by email
              </a>
            )}
            <p className="text-ink/75">This sends a request. Your order is confirmed once the organizer replies.</p>
          </div>
        ) : (
          <button type="button" disabled={!paymentEnabled || !hasItems} className="btn mt-6 w-full">
            {paymentEnabled ? "Continue to checkout" : "Checkout opens soon"}
          </button>
        )}
      </section>

      {hasItems && !summaryReached && (
        <a href="#order-summary" className="cart-bar fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 bg-night px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-lg text-white lg:hidden">
          <span className="tabular-nums"><span key={itemCount} className="tick inline-block">{countLabel}</span>, <strong className="font-semibold">{fmt(finalTotal)}</strong></span>
          <span className="font-semibold text-green">View order</span>
        </a>
      )}
    </div>
  );
}
