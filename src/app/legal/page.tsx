import type { Metadata } from "next";
import Link from "next/link";
import { EVENT, LEGAL } from "@/content/event";

export const metadata: Metadata = { title: `Legal notice | ${EVENT.name}`, robots: { index: false } };

export default function Legal() {
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <Link href="/" className="font-bold underline">← Back</Link>
      <h1 className="comic mt-6 text-5xl">Legal notice</h1>
      <div className="panel mt-8 space-y-4 bg-cream p-6 text-navy">
        <p><strong>Event organizer:</strong> {LEGAL.company}</p>
        <p><strong>Contact:</strong> {LEGAL.contact}</p>
        <p><strong>Website built by:</strong> Itech Services</p>
        <p><strong>Hosting:</strong> {LEGAL.hostingProvider}</p>
        <p><strong>Ticketing and payments:</strong> handled by Eventbrite. No payment information is collected or stored on this website.</p>
        <p>Artist names, photos and the event poster are used with the permission of their owners.</p>
      </div>
    </main>
  );
}
