// Tous les textes du site. Les lignes marquées « PROVISOIRE » attendent les infos du client.

export const EVENT = {
  name: "The 2027 Take Over",
  organizer: "Xperience",
  // 1er janvier 2027, 20 h à 3 h, heure d'Ottawa (UTC-5)
  startsAt: "2027-01-01T20:00:00-05:00",
  endsAt: "2027-01-02T03:00:00-05:00",
  dateLabel: "Friday, January 1st, 2027",
  timeLabel: "8 PM – 3 AM",
  host: "Ronny.R",
  lineup: ["Banzz (live drums)", "Albina Sydney (hype)", "Cayden Danydonc (music policy)"],
  venue: {
    name: "Guvnor Lounge",
    street: "1575 St Laurent Blvd",
    city: "Ottawa",
    region: "ON",
    country: "CA",
  },
};

export const CURRENCY = "CAD";

// Le paiement en ligne n'est pas encore branché : les boutons affichent « Coming soon ».
export const PAYMENT_ENABLED = false;

// Code mis en avant sur la page (il doit exister dans PROMO_CODES, voir .env.example).
export const FEATURED_CODE = "TAKEOVER2027"; // PROVISOIRE

export type Item = {
  id: string;
  name: string;
  note: string;
  glass: number | null; // prix du verre, null = vendu à la bouteille seulement
  bottle: number;
};

// PROVISOIRE : carte et prix d'exemple, à remplacer par la vraie carte du Guvnor Lounge.
export const MENU: Item[] = [
  { id: "moet-imperial", name: "Moët & Chandon Impérial Brut", note: "The classic. Crisp, fresh, fruity.", glass: 18, bottle: 120 },
  { id: "veuve-clicquot", name: "Veuve Clicquot Yellow Label", note: "Rich and toasty, with that famous orange label.", glass: 20, bottle: 140 },
  { id: "moet-rose", name: "Moët & Chandon Rosé Impérial", note: "Red berries and a pink glow for midnight.", glass: 22, bottle: 150 },
  { id: "dom-perignon", name: "Dom Pérignon Vintage", note: "For the table that wants to be remembered.", glass: null, bottle: 450 },
  { id: "ace-of-spades", name: "Armand de Brignac Brut Gold", note: "The gold bottle. Sparklers included.", glass: null, bottle: 750 },
];

// Retrait à la soirée
export const PICKUP_STEPS = [
  { title: "Pre-order online", text: "Pick your glass or bottle and apply your promo code before the party." },
  { title: "Get your QR code", text: "Your confirmation email has an order number and a QR code. Screenshot it, the venue can be busy on signal." },
  { title: "Skip the line", text: "Go to the Pre-order counter at the bar. Show your QR code and an ID matching the name on the order. You must be 19+." },
  { title: "Cheers", text: "Glasses are served right away. Bottles come to you with ice and glasses. Pick up anytime before 1 AM." },
];

export const CONTACT = {
  email: "contact@example.com", // PROVISOIRE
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

// Lien billetterie (facultatif) : NEXT_PUBLIC_EVENTBRITE_URL dans les variables d'environnement.
export const ticketsUrl = process.env.NEXT_PUBLIC_EVENTBRITE_URL || null;

export const fullAddress = `${EVENT.venue.street}, ${EVENT.venue.city}, ${EVENT.venue.region}`;
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
