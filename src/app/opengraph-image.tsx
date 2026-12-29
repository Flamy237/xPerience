import { ImageResponse } from "next/og";
import { EVENT } from "@/content/event";

// Image d'aperçu pour WhatsApp, Facebook et Instagram. À remplacer par l'affiche quand elle arrive
// (déposer public/og.jpg et supprimer ce fichier, ou garder celui-ci).
export const alt = `${EVENT.name} – ${EVENT.dateLabel}, ${EVENT.venue.name}, Ottawa`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#d7261e",
          padding: 64,
          color: "white",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 32, fontWeight: 800, letterSpacing: 4 }}>{EVENT.organizer.toUpperCase()} PRESENTS</div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 128, fontWeight: 900, lineHeight: 0.9 }}>
          <div style={{ display: "flex" }}>
            THE&nbsp;<span style={{ color: "#b6ff1a" }}>2027</span>
          </div>
          <div style={{ display: "flex" }}>TAKE OVER</div>
        </div>
        <div style={{ display: "flex", fontSize: 36, fontWeight: 700, background: "#0b1b3f", padding: "12px 24px", alignSelf: "flex-start" }}>
          JAN 1, 2027 · 8 PM · GUVNOR LOUNGE, OTTAWA
        </div>
      </div>
    ),
    size,
  );
}
