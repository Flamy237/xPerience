import type { Metadata } from "next";
import Link from "next/link";
import PageFade from "@/components/PageFade";
import { PHOTO_CREDITS } from "@/content/bottles";
import { EVENT, LEGAL } from "@/content/event";

export const metadata: Metadata = { title: `Legal notice | ${EVENT.name}`, robots: { index: false } };

// "CC BY-SA 2.0" -> https://creativecommons.org/licenses/by-sa/2.0/
function licenseUrl(license: string) {
  const [, type, version] = license.toLowerCase().split(" ");
  return `https://creativecommons.org/licenses/${type}/${version}/`;
}

export default function Legal() {
  return (
    <PageFade>
      <main className="min-h-screen bg-white px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <Link href="/" className="font-semibold underline underline-offset-4">Back to {EVENT.name}</Link>
          <h1 className="h2 mt-10">Legal notice</h1>
          <div className="mt-10 space-y-4 text-lg">
            <p><strong>Event organizer:</strong> {LEGAL.company}</p>
            {LEGAL.contact && <p><strong>Contact:</strong> {LEGAL.contact}</p>}
            <p><strong>Website built by:</strong> Itech Services</p>
            <p><strong>Hosting:</strong> {LEGAL.hostingProvider}</p>
            <p><strong>Payments:</strong> online pre-orders are not active yet. This website does not collect or store payment-card details.</p>
          </div>
          <h2 className="mt-14 font-cond text-3xl font-semibold">Photo credits</h2>
          <p className="mt-4 text-lg">The event title, logo and artist photos come from the official poster by Xperience. The champagne photos below were cropped or cut out for this site. Each edited photo keeps the license of the original. Brand names belong to their owners, who are not affiliated with this event.</p>
          <ul className="mt-4 space-y-2 text-lg">
            {PHOTO_CREDITS.map((c) => (
              <li key={c.what}>
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="underline">{c.what}</a>, {c.by},{" "}
                <a href={licenseUrl(c.license)} target="_blank" rel="noopener noreferrer" className="underline">{c.license}</a>
              </li>
            ))}
          </ul>
        </div>
      </main>
    </PageFade>
  );
}
