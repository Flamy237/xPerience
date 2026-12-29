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
        <p>This website does not ask for your name, email or payment details. Tickets are bought on Eventbrite, under Eventbrite&apos;s own privacy policy.</p>
        <p>When you check a promo code or click &quot;Get tickets&quot;, we count it anonymously so the organizer knows which codes are used. To stop abuse, we keep a scrambled fingerprint of your IP address for up to 24 hours. It cannot be turned back into your address.</p>
        <p>We do not use advertising cookies or trackers. The map is provided by Google Maps, which may set its own cookies.</p>
        <p>Questions: {LEGAL.contact}</p>
      </div>
    </main>
  );
}
