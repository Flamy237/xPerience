import Link from "next/link";
import Countdown from "@/components/Countdown";
import Menu from "@/components/Menu";
import MusicPlayer from "@/components/MusicPlayer";
import ScrollReveal from "@/components/ScrollReveal";
import {
  CONTACT,
  CURRENCY,
  EVENT,
  MENU,
  PAYMENT_ENABLED,
  PICKUP_STEPS,
  SOCIALS,
  fullAddress,
  siteUrl,
  ticketsUrl,
} from "@/content/event";
import { normalizeCode } from "@/lib/promo";

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const initialCode = normalizeCode(typeof params.code === "string" ? params.code : "") ?? "";
  const mapQuery = encodeURIComponent(`${EVENT.venue.name}, ${fullAddress}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: EVENT.name,
    startDate: EVENT.startsAt,
    endDate: EVENT.endsAt,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: {
      "@type": "Place",
      name: EVENT.venue.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: EVENT.venue.street,
        addressLocality: EVENT.venue.city,
        addressRegion: EVENT.venue.region,
        addressCountry: EVENT.venue.country,
      },
    },
    image: [`${siteUrl}/opengraph-image`],
    organizer: { "@type": "Organization", name: EVENT.organizer, url: siteUrl },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <MusicPlayer />
      <ScrollReveal />

      <header className="hero halftone relative overflow-hidden px-5 pt-20 pb-14 text-center sm:pt-24">
        <p className="mx-auto mb-4 inline-block -rotate-2 border-3 border-navy bg-navy px-3 py-1 font-bold uppercase tracking-widest text-lime">
          {EVENT.dateLabel} · {EVENT.timeLabel}
        </p>
        <h1 className="comic text-6xl text-white sm:text-8xl lg:text-9xl">
          The <span className="text-lime">2027</span>
          <br />
          Take Over
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg font-semibold">
          Reserve a glass or bottle of champagne for the night. Check your promo code and see the menu before pre-orders open.
        </p>
        <p className="mt-2 font-bold uppercase tracking-wider">
          {EVENT.venue.name}, {EVENT.venue.city} · Hosted by {EVENT.host}
        </p>
        <div className="mt-6 flex justify-center">
          <Countdown target={EVENT.startsAt} />
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <a href="#champagne" className="btn-ticket">
            Explore the champagne menu
          </a>
          {ticketsUrl && (
            <a href={ticketsUrl} target="_blank" rel="noopener noreferrer" className="btn-ticket bg-white!">
              Get tickets
            </a>
          )}
        </div>
      </header>

      <main>
        <section id="champagne" className="scroll-mt-4 bg-cream px-5 py-16 text-navy sm:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="reveal-on-scroll comic mb-8 text-5xl text-poster-red sm:text-7xl">Pop the bottle</h2>
            <Menu
              items={MENU}
              currency={CURRENCY}
              initialCode={initialCode}
              paymentEnabled={PAYMENT_ENABLED}
            />
          </div>
        </section>

        <section id="pickup" className="bg-sand px-5 py-16 text-navy sm:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="reveal-on-scroll comic mb-8 text-5xl text-poster-red sm:text-7xl">How your order works</h2>
            <ol className="pickup-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PICKUP_STEPS.map((s, i) => (
                <li key={s.title} className="pickup-card reveal-on-scroll bg-white p-5">
                  <span className="pickup-step-number" aria-hidden="true">{i + 1}</span>
                  <h3 className="mt-4 font-display text-2xl uppercase tracking-wide">{s.title}</h3>
                  <p className="mt-1">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="venue" className="halftone bg-cream px-5 py-16 sm:py-20">
          <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
            <div className="venue-card reveal-on-scroll">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-poster-red">Ottawa · New Year&apos;s Eve</p>
              <h2 className="comic text-5xl sm:text-6xl">The spot</h2>
              <p className="mt-6 font-display text-3xl uppercase">{EVENT.venue.name}</p>
              <p className="mt-1 text-lg text-navy/75">{fullAddress}</p>
              <div className="mt-6 border-t border-navy/10 pt-5">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-navy/55">On the decks</p>
                <p className="mt-2 font-semibold">{EVENT.lineup.join(" · ")}</p>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ticket mt-6 text-xl"
              >
                Get directions
              </a>
            </div>
            <div className="venue-map reveal-on-scroll aspect-video overflow-hidden">
              <iframe
                title={`Map of ${EVENT.venue.name}`}
                src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                className="h-full w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t-3 border-navy bg-navy px-5 py-10">
        <div className="mx-auto flex max-w-5xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-2xl text-lime">{EVENT.name}</p>
            <p className="text-sm text-white/70">
            Presented by {EVENT.organizer}
            {CONTACT.email && <> · <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></>}
            </p>
          </div>
          <ul className="flex gap-4 font-bold uppercase tracking-wider">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-lime">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex gap-4 text-sm text-white/70">
            <li><Link href="/legal" className="hover:text-white">Legal notice</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy</Link></li>
          </ul>
        </div>
      </footer>
    </>
  );
}
