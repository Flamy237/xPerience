import Image from "next/image";
import type { Artist } from "@/content/event";

export default function ArtistCard({ artist, tilt }: { artist: Artist; tilt: string }) {
  const initials = artist.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2);
  return (
    <figure className={`panel halftone bg-navy ${tilt}`}>
      <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
        {artist.image ? (
          <Image
            src={artist.image}
            alt={artist.name}
            fill
            sizes="(max-width: 640px) 90vw, 30vw"
            className="object-cover object-top grayscale"
          />
        ) : (
          // Emplacement provisoire en attendant la photo détourée
          <div className="flex h-full items-center justify-center">
            <span className="comic text-8xl text-white/90">{initials}</span>
          </div>
        )}
      </div>
      <figcaption className="border-t-3 border-navy bg-lime px-4 py-3 text-navy">
        <div className="font-display text-3xl uppercase leading-none">{artist.name}</div>
        <div className="text-sm font-bold uppercase tracking-widest">{artist.role}</div>
      </figcaption>
    </figure>
  );
}
