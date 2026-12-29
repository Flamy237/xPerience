// Tous les textes du site. Les lignes marquées « PROVISOIRE » attendent les infos du client.

export const EVENT = {
  name: "The 2027 Take Over",
  organizer: "Xperience",
  tagline: "New Year's night. One room. No limits.", // PROVISOIRE
  description:
    "Start 2027 the loud way. Live drums, non-stop hype and a music policy built for the dance floor, all night long at Guvnor Lounge.", // PROVISOIRE
  // 1er janvier 2027, 20 h à 3 h, heure d'Ottawa (UTC-5)
  startsAt: "2027-01-01T20:00:00-05:00",
  endsAt: "2027-01-02T03:00:00-05:00",
  dateLabel: "Friday, January 1st, 2027",
  timeLabel: "8 PM – 3 AM",
  host: "Ronny.R",
  venue: {
    name: "Guvnor Lounge",
    street: "1575 St Laurent Blvd",
    city: "Ottawa",
    region: "ON",
    country: "CA",
  },
};

export type Artist = { name: string; role: string; image: string | null };

// Mettre les photos détourées dans public/artists/ puis indiquer le chemin (ex. "/artists/banzz.png").
export const ARTISTS: Artist[] = [
  { name: "Banzz", role: "Live drums", image: null },
  { name: "Albina Sydney", role: "Hype", image: null },
  { name: "Cayden Danydonc", role: "Music policy", image: null },
];

// Affiche ou logo : mettre le fichier dans public/ puis indiquer le chemin (ex. "/poster.jpg").
export const POSTER_IMAGE: string | null = null;

export const FAQ: { q: string; a: string }[] = [
  // PROVISOIRE : réponses à confirmer avec Xperience
  { q: "Is there an age limit?", a: "19+ only. Valid government ID required at the door." },
  { q: "What's the dress code?", a: "Dress to impress. The venue may refuse entry at its discretion." },
  { q: "Can I get a refund?", a: "Tickets are non-refundable. See Eventbrite for the organizer's full policy." },
  { q: "How do promo codes work?", a: "Enter your code above to see your new price, then tap Get tickets. The code is already applied when you land on Eventbrite." },
  { q: "Where do I get my ticket?", a: "Your ticket is emailed by Eventbrite right after payment. Show it on your phone at the door." },
];

export const CONTACT = {
  email: "contact@example.com", // PROVISOIRE
  whatsapp: null as string | null, // PROVISOIRE, ex. "+16135550000"
};

export const SOCIALS: { label: string; url: string }[] = [
  // PROVISOIRE : liens des comptes de Xperience
  { label: "Instagram", url: "https://instagram.com/" },
  { label: "TikTok", url: "https://tiktok.com/" },
  { label: "Facebook", url: "https://facebook.com/" },
];

export const LEGAL = {
  company: "Xperience", // PROVISOIRE : nom légal
  contact: "contact@example.com", // PROVISOIRE
  hostingProvider: "Vercel Inc. (https://vercel.com)",
};

export const fullAddress = `${EVENT.venue.street}, ${EVENT.venue.city}, ${EVENT.venue.region}`;
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
