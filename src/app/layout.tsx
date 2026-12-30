import type { Metadata, Viewport } from "next";
import { Bangers, Inter } from "next/font/google";
import { EVENT, fullAddress, siteUrl } from "@/content/event";
import "./globals.css";

const bangers = Bangers({ variable: "--font-bangers", weight: "400", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const description = `Explore the champagne menu for ${EVENT.name}: ${EVENT.dateLabel} at ${EVENT.venue.name}, ${fullAddress}. Check your promo code and return when online pre-orders open.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${EVENT.name} | ${EVENT.venue.name}, Ottawa – Jan 1, 2027`,
  description,
  openGraph: {
    title: EVENT.name,
    description,
    type: "website",
    locale: "en_CA",
    siteName: EVENT.name,
  },
  twitter: { card: "summary_large_image", title: EVENT.name, description },
};

export const viewport: Viewport = { themeColor: "#c4453d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bangers.variable} ${inter.variable} antialiased`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
