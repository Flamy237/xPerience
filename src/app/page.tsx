import Image from "next/image";
import Link from "next/link";
import heroPhoto from "@/assets/bottles/hero.webp";
import artists from "@/assets/event/artists.webp";
import paper from "@/assets/event/paper.svg";
import title from "@/assets/event/title.svg";
import xp from "@/assets/event/xp.svg";
import Bubbles from "@/components/Bubbles";
import Countdown from "@/components/Countdown";
import Menu from "@/components/Menu";
import MusicPlayer from "@/components/MusicPlayer";
import PageFade from "@/components/PageFade";
import ScrollReveal from "@/components/ScrollReveal";
import {
  CONTACT,
  CURRENCY,
  EVENT,
  MENU,
  PAYMENT_ENABLED,
  PICKUP_STEPS,
  SOCIALS,
  TICKETS,
  fullAddress,
  siteUrl,
  ticketsUrl,
} from "@/content/event";
import { normalizeCode } from "@/lib/promo";

const cheapestBottle = Math.min(...MENU.map((item) => item.bottle));
const cheapestGlass = Math.min(...MENU.flatMap((item) => item.glass ?? []));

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
    image: [`${siteUrl}/opengraph-image.jpg`],
    organizer: { "@type": "Organization", name: EVENT.organizer, url: siteUrl },
  };

  return (
    <PageFade>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <ScrollReveal />

      <div className="sticky top-0 z-40 bg-night text-white">
        <div className="wrap flex h-16 items-center justify-between gap-6">
          <a href="#top" className="flex items-center gap-3 font-cond text-xl font-semibold whitespace-nowrap">
            <Image src={xp} alt={EVENT.organizer} className="h-8 w-auto" />
            {EVENT.name}
          </a>
          <nav aria-label="Main" className="hidden gap-8 md:flex">
            <a href="#champagne" className="nav-link">Champagne</a>
            <a href="#pickup" className="nav-link">Pickup</a>
            <a href="#lineup" className="nav-link">Lineup</a>
            <a href="#venue" className="nav-link">Venue</a>
          </nav>
          <MusicPlayer />
        </div>
      </div>

      <header id="top" className="hero">
        <div className="hero-photo">
          <Image src={heroPhoto} alt="Close-up of a Moët & Chandon bottle next to two champagne flutes" fill preload sizes="(min-width: 1024px) 54vw, 100vw" className="object-cover object-[12%_50%]" />
          <Bubbles />
        </div>
        <div className="hero-red poster-red" aria-hidden="true" />
        <div className="wrap hero-text">
          <h1>
            <Image src={title} alt={EVENT.name} preload className="hero-title" />
          </h1>
          <div className="hero-rest">
            <p className="max-w-lg text-xl leading-normal">
              Reserve your champagne ahead of the party and pick it up at the bar. Glasses from ${cheapestGlass}, bottles from ${cheapestBottle}.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#champagne" className="btn btn-white">View the champagne list</a>
              {ticketsUrl && (
                <a href={ticketsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light">Get tickets</a>
              )}
            </div>
            <dl className="hero-facts">
              <div><dt>Date</dt><dd>{EVENT.dateLabel}<br />{EVENT.timeLabel}</dd></div>
              <div><dt>Venue</dt><dd>{EVENT.venue.name}, {EVENT.venue.city}<br />19+ with photo ID</dd></div>
              <div><dt>Tickets on Eventbrite</dt><dd>{TICKETS.map((t, i) => <span key={t.name} className="whitespace-nowrap">{t.name} ${t.price}{i < TICKETS.length - 1 && ", "}</span>)}</dd></div>
              <div><dt>Starts in</dt><dd><Countdown target={EVENT.startsAt} /></dd></div>
            </dl>
          </div>
        </div>
      </header>

      <main>
        <section id="champagne" className="wrap py-20 sm:py-28">
          <Menu
            items={MENU}
            currency={CURRENCY}
            initialCode={initialCode}
            paymentEnabled={PAYMENT_ENABLED}
            contact={CONTACT}
          />
        </section>

        <section id="pickup" className="bg-surface py-20 sm:py-28">
          <div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.6fr]">
            <h2 data-reveal className="h2 fade">Ordering and pickup</h2>
            <ol>
              {PICKUP_STEPS.map((s, i) => (
                <li key={s.title} data-reveal className="step">
                  <span className="text-lg font-semibold text-red-dark tabular-nums" aria-hidden="true">{i + 1}</span>
                  <h3 className="font-cond text-2xl font-semibold leading-tight">{s.title}</h3>
                  <p className="text-lg text-ink/80">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="lineup" className="wrap grid items-center gap-x-16 gap-y-10 py-20 sm:py-28 lg:grid-cols-[1.65fr_1fr]">
          <div data-reveal className="artists poster-red">
            <Image src={artists} alt="The artists from the event poster" sizes="(min-width: 1024px) 800px, 100vw" className="artists-photo" />
            <Image src={paper} alt="" className="artists-paper" />
          </div>
          <div>
            <h2 data-reveal className="h2 fade">Lineup</h2>
            <ul className="mt-6">
              {[...EVENT.lineup, { name: EVENT.host, role: "host" }].map((artist) => (
                <li key={artist.name} data-reveal className="act">
                  <span className="line font-cond text-[2.4rem] font-semibold leading-none xl:text-[2.75rem]"><span>{artist.name}</span></span>
                  <span className="text-lg font-medium text-red">{artist.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="venue" className="grid bg-night text-white lg:grid-cols-2">
          <div data-reveal className="fade flex flex-col justify-center px-5 py-20 sm:px-8 lg:py-32 lg:pl-[max(2rem,calc(50vw-40rem))]">
            <p className="text-lg text-white/80">Ottawa · New Year&apos;s Eve</p>
            <h2 className="h2 mt-2 text-green">{EVENT.venue.name}</h2>
            <p className="mt-4 text-xl">{fullAddress}</p>
            <div className="mt-8">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                Get directions
              </a>
            </div>
          </div>
          <iframe
            title={`Map of ${EVENT.venue.name}`}
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            className="block h-80 w-full bg-surface lg:h-full lg:min-h-[34rem]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      </main>

      <footer className="border-t border-white/15 bg-night py-12 text-white/75">
        <div className="wrap flex flex-wrap items-baseline justify-between gap-x-12 gap-y-5">
          <p>
            <span className="font-semibold text-white">{EVENT.name}</span>, presented by {EVENT.organizer}
            {CONTACT.email && <>, <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></>}
          </p>
          {SOCIALS.length > 0 && (
            <ul className="flex gap-6">
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-white">{s.label}</a>
                </li>
              ))}
            </ul>
          )}
          <ul className="flex gap-6">
            <li><Link href="/legal" className="hover:text-white hover:underline">Legal notice and photo credits</Link></li>
            <li><Link href="/privacy" className="hover:text-white hover:underline">Privacy</Link></li>
          </ul>
        </div>
      </footer>
    </PageFade>
  );
}
