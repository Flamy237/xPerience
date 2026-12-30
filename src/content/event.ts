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
  lineup: [
    { name: "Banzz", role: "live drums" },
    { name: "Albina Sydney", role: "hype" },
    { name: "Cayden Danydonc", role: "music policy" },
  ],
  venue: {
    name: "Guvnor Lounge",
    street: "1575 St Laurent Blvd",
    city: "Ottawa",
    region: "ON",
    country: "CA",
  },
};

// Tarifs des billets, d'après l'affiche (vente sur Eventbrite)
export const TICKETS = [
  { name: "Presale", price: 10 },
  { name: "Early bird", price: 15 },
  { name: "Regular", price: 20 },
];

export const CURRENCY = "CAD";

// Le paiement reste désactivé jusqu'à la configuration du prestataire.
export const PAYMENT_ENABLED = false;

export type Item = {
  id: string;
  name: string;
  note: string;
  glass: number | null; // prix du verre, null = vendu à la bouteille seulement
  bottle: number;
};

// PROVISOIRE : carte et prix d'exemple, à remplacer par la vraie carte du Guvnor Lounge.
export const MENU: Item[] = [
  { id: "moet-imperial", name: "Moët & Chandon Impérial Brut", note: "Green apple and citrus, bright and easy to drink.", glass: 18, bottle: 120 },
  { id: "veuve-clicquot", name: "Veuve Clicquot Yellow Label", note: "Mostly Pinot Noir. Fuller, with ripe fruit and brioche.", glass: 20, bottle: 140 },
  { id: "moet-rose", name: "Moët & Chandon Rosé Impérial", note: "Strawberry and raspberry, with a dry finish.", glass: 22, bottle: 150 },
  { id: "dom-perignon", name: "Dom Pérignon Vintage", note: "Made only in the best years, from a single harvest.", glass: null, bottle: 450 },
  { id: "ace-of-spades", name: "Armand de Brignac Brut Gold", note: "The gold Ace of Spades bottle, served with sparklers.", glass: null, bottle: 750 },
];

// Retrait à la soirée
export const PICKUP_STEPS = [
  { title: "Pick your champagne", text: "Select glasses or bottles. Your total updates as you go." },
  { title: "Add your promo code", text: "Enter the code from your promoter to see your prices." },
  { title: "Pay online", text: "Payment confirms your order. Keep the confirmation on your phone." },
  { title: "Pick up at the bar", text: "On January 1, show your confirmation and photo ID to the bar team at Guvnor Lounge. You must be 19+. The event runs from 8 PM to 3 AM." },
];

// À remplir avec le client : dès qu'un contact est renseigné, le panier propose d'envoyer la demande
// de réservation par WhatsApp ou par e-mail tant que le paiement en ligne n'est pas ouvert.
export const CONTACT = {
  email: null as string | null,
  whatsapp: null as string | null, // format international, chiffres seulement, ex. "16135550123"
};

export const SOCIALS: { label: string; url: string }[] = [
  // Add the organizer's confirmed social profiles here.
];

export const LEGAL = {
  company: "Xperience", // PROVISOIRE : nom légal
  contact: null as string | null,
  hostingProvider: "Vercel Inc. (https://vercel.com)",
};

// Lien billetterie (facultatif) : NEXT_PUBLIC_EVENTBRITE_URL dans les variables d'environnement.
export const ticketsUrl = process.env.NEXT_PUBLIC_EVENTBRITE_URL || null;

export const fullAddress = `${EVENT.venue.street}, ${EVENT.venue.city}, ${EVENT.venue.region}`;
// Sans NEXT_PUBLIC_SITE_URL, on prend le domaine de production fourni par Vercel.
const vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelDomain ? `https://${vercelDomain}` : "http://localhost:3000");
