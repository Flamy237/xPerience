import type { Metadata, Viewport } from "next";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { EVENT, fullAddress, siteUrl } from "@/content/event";
import "./globals.css";

const barlow = Barlow({ variable: "--font-barlow", weight: ["400", "500", "600"], subsets: ["latin"] });
const barlowCondensed = Barlow_Condensed({ variable: "--font-barlow-condensed", weight: ["500", "600"], subsets: ["latin"] });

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

export const viewport: Viewport = { themeColor: "#14162f" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${barlow.variable} ${barlowCondensed.variable} antialiased`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
