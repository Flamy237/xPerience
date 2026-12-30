import type { Metadata } from "next";
import Link from "next/link";
import PageFade from "@/components/PageFade";
import { EVENT, LEGAL } from "@/content/event";

export const metadata: Metadata = { title: `Privacy | ${EVENT.name}`, robots: { index: false } };

export default function Privacy() {
  return (
    <PageFade>
      <main className="min-h-screen bg-white px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="font-semibold underline underline-offset-4">Back to {EVENT.name}</Link>
          <h1 className="h2 mt-10">Privacy</h1>
          <div className="mt-10 space-y-4 text-lg">
            <p>Online pre-orders and payments are not active yet. This website does not collect or store payment-card details. This notice will be updated when checkout is configured.</p>
            <p>When you check a promo code, the code is sent to our server for validation and is not stored. Temporary in-memory data is used to limit repeated attempts.</p>
            <p>We do not use advertising cookies or trackers. The map is provided by Google Maps, which may set its own cookies.</p>
            <p>If you turn the music off, that choice is saved in your browser so the music stays off next time. It is not sent to us.</p>
            {LEGAL.contact && <p>Questions: {LEGAL.contact}</p>}
          </div>
        </div>
      </main>
    </PageFade>
  );
}
