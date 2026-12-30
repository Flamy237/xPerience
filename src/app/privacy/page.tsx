import type { Metadata } from "next";
import Link from "next/link";
import { EVENT, LEGAL } from "@/content/event";

export const metadata: Metadata = { title: `Privacy | ${EVENT.name}`, robots: { index: false } };

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <Link href="/" className="font-bold underline">← Back</Link>
      <h1 className="comic mt-6 text-5xl">Privacy</h1>
      <div className="panel mt-8 space-y-4 bg-cream p-6 text-navy">
        <p>Online pre-orders and payments are not active yet. This website does not collect or store payment-card details. This notice will be updated when checkout is configured.</p>
        <p>When you check a promo code, the code is sent to our server for validation and is not stored. Temporary in-memory data is used to limit repeated attempts.</p>
        <p>We do not use advertising cookies or trackers. The map is provided by Google Maps, which may set its own cookies.</p>
        {LEGAL.contact && <p>Questions: {LEGAL.contact}</p>}
      </div>
    </main>
  );
}
