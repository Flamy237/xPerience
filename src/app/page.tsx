import Image from "next/image";
import Link from "next/link";
import ArtistCard from "@/components/ArtistCard";
import Countdown from "@/components/Countdown";
import TicketBox, { type TierView } from "@/components/TicketBox";
import { ARTISTS, CONTACT, EVENT, FAQ, POSTER_IMAGE, SOCIALS, fullAddress, siteUrl } from "@/content/event";
import { getSettings } from "@/lib/data";
import { normalizeCode, TIER_IDS, TIER_LABELS } from "@/lib/promo";

export const dynamic = "force-dynamic";

function eventIsOver() {
  return Date.now() > new Date(EVENT.endsAt).getTime();
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const settings = await getSettings();
  const params = await searchParams;
  const initialCode = normalizeCode(typeof params.code === "string" ? params.code : "") ?? "";
  const isOver = eventIsOver();

  const tiers: TierView[] = TIER_IDS.map((id) => ({
    id,
    label: TIER_LABELS[id],
    price: settings.tiers[id].price,
    status: settings.tiers[id].status,
  }));
  const onSale = tiers.filter((t) => t.status === "on_sale");
  const mapQuery = encodeURIComponent(`${EVENT.venue.name}, ${fullAddress}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: EVENT.name,
    description: EVENT.description,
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
    performer: ARTISTS.map((a) => ({ "@type": "Person", name: a.name })),
    offers: tiers.map((t) => ({
      "@type": "Offer",
      name: t.label,
      price: t.price,
      priceCurrency: settings.currency,
      availability:
        t.status === "on_sale"
          ? "https://schema.org/InStock"
          : t.status === "sold_out"
            ? "https://schema.org/SoldOut"
            : "https://schema.org/PreOrder",
      url: settings.eventbriteUrl,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* ACCUEIL */}
      <header className="halftone relative overflow-hidden">
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <span className="font-display text-2xl tracking-wide">{EVENT.organizer}</span>
          {!isOver && onSale.length > 0 && (
            <a href="#tickets" className="hidden border-3 border-navy bg-lime px-4 py-1 font-display text-xl uppercase text-navy sm:block">
              Get tickets
            </a>
          )}
        </nav>

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-6 pb-16 md:grid-cols-[1.2fr_1fr] md:pt-12 md:pb-24">
          <div>
            <p className="mb-3 inline-block -rotate-2 border-3 border-navy bg-navy px-3 py-1 font-bold uppercase tracking-widest text-lime">
              {EVENT.dateLabel}
            </p>
            <h1 className="comic text-6xl text-white sm:text-8xl lg:text-9xl">
              The <span className="text-lime">2027</span>
              <br />
              Take Over
            </h1>
            <p className="mt-5 max-w-md text-lg font-semibold">{EVENT.tagline}</p>
            <p className="mt-2 font-bold uppercase tracking-wider">
              {EVENT.timeLabel} · {EVENT.venue.name}, {EVENT.venue.city}
            </p>
            <div className="mt-6">
              {isOver ? null : <Countdown target={EVENT.startsAt} />}
            </div>
            {!isOver && onSale.length > 0 && (
              <a href="#tickets" className="btn-ticket mt-8">
                Get tickets
              </a>
            )}
          </div>

          <div className="relative mx-auto w-full max-w-sm rotate-2">
            {POSTER_IMAGE ? (
              <div className="panel relative aspect-[4/5] overflow-hidden">
                <Image src={POSTER_IMAGE} alt={`${EVENT.name} poster`} fill priority sizes="(max-width: 768px) 90vw, 400px" className="object-cover" />
              </div>
            ) : (
              // Affiche provisoire
              <div className="panel flex aspect-[4/5] flex-col justify-between bg-navy p-6">
                <span className="comic text-5xl text-lime">2027</span>
                <div>
                  <p className="font-display text-3xl uppercase">Banzz · Albina Sydney · Cayden Danydonc</p>
                  <p className="mt-2 font-bold uppercase tracking-widest text-lime">Hosted by {EVENT.host}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <main>
        {isOver && (
          <section className="bg-navy px-5 py-16 text-center">
            <h2 className="comic text-5xl text-lime sm:text-7xl">Thank you!</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg">
              What a way to start 2027. Thanks to everyone who came out to {EVENT.venue.name}. Follow us for the next one.
            </p>
          </section>
        )}

        {/* L'ÉVÉNEMENT */}
        <section id="event" className="bg-cream px-5 py-16 text-navy sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
            <h2 className="comic text-5xl text-poster-red sm:text-7xl">The night</h2>
            <div>
              <p className="text-lg leading-relaxed">{EVENT.description}</p>
              <dl className="mt-8 grid grid-cols-2 gap-4">
                {[
                  ["Date", EVENT.dateLabel],
                  ["Time", EVENT.timeLabel],
                  ["Venue", EVENT.venue.name],
                  ["Host", EVENT.host],
                ].map(([k, v]) => (
                  <div key={k} className="panel bg-white p-4">
                    <dt className="text-xs font-bold uppercase tracking-widest opacity-60">{k}</dt>
                    <dd className="font-display text-2xl uppercase">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* ARTISTES */}
        <section id="artists" className="halftone px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <h2 className="comic mb-10 text-5xl sm:text-7xl">The line-up</h2>
            <div className="grid gap-8 sm:grid-cols-3">
              {ARTISTS.map((a, i) => (
                <ArtistCard key={a.name} artist={a} tilt={["-rotate-1", "rotate-1", "-rotate-2"][i % 3]} />
              ))}
            </div>
          </div>
        </section>

        {/* BILLETS */}
        {!isOver && (
          <section id="tickets" className="scroll-mt-4 bg-navy px-5 py-16 sm:py-24">
            <div className="mx-auto max-w-4xl">
              <h2 className="comic mb-8 text-5xl text-lime sm:text-7xl">Tickets</h2>
              <TicketBox tiers={tiers} currency={settings.currency} initialCode={initialCode} />
            </div>
          </section>
        )}

        {/* LIEU */}
        <section id="venue" className="bg-cream px-5 py-16 text-navy sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2">
            <div>
              <h2 className="comic text-5xl text-poster-red sm:text-7xl">The spot</h2>
              <p className="mt-6 font-display text-3xl uppercase">{EVENT.venue.name}</p>
              <p className="text-lg">{fullAddress}</p>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ticket mt-6 text-xl"
              >
                Get directions
              </a>
            </div>
            <div className="panel aspect-video overflow-hidden bg-white">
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

        {/* INFOS PRATIQUES */}
        <section id="info" className="px-5 py-16 sm:py-24">
          <div className="mx-auto max-w-3xl">
            <h2 className="comic mb-8 text-5xl sm:text-7xl">Good to know</h2>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="panel group bg-cream p-4 text-navy">
                  <summary className="cursor-pointer list-none font-display text-2xl uppercase">
                    <span className="mr-2 inline-block transition group-open:rotate-45">+</span>
                    {f.q}
                  </summary>
                  <p className="mt-2 pl-6">{f.a}</p>
                </details>
              ))}
            </div>
            <p className="mt-8 font-semibold">
              Questions? Email <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              {CONTACT.whatsapp && (
                <>
                  {" "}or message us on{" "}
                  <a className="underline" href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                    WhatsApp
                  </a>
                </>
              )}
              .
            </p>
          </div>
        </section>
      </main>

      {/* PIED DE PAGE */}
      <footer className="border-t-3 border-navy bg-navy px-5 pt-10 pb-28 sm:pb-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-display text-2xl text-lime">{EVENT.name}</p>
            <p className="text-sm text-white/70">Presented by {EVENT.organizer}</p>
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

      {/* Bouton toujours visible sur mobile */}
      {!isOver && onSale.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t-3 border-navy bg-poster-red p-3 sm:hidden">
          <a href="#tickets" className="btn-ticket w-full">
            Get tickets
          </a>
        </div>
      )}
    </>
  );
}
