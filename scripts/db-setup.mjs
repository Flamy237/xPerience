// Crée les tables et les réglages par défaut. Usage : npm run db:setup
import { readFileSync } from "node:fs";
import postgres from "postgres";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL manquant (voir .env.example).");
  process.exit(1);
}

const sql = postgres(url, { max: 1 });
const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");

const defaults = {
  currency: "CAD",
  eventbriteUrl: "https://www.eventbrite.ca/",
  tiers: {
    presale: { price: 10, status: "sold_out" },
    early: { price: 15, status: "on_sale" },
    regular: { price: 20, status: "soon" },
  },
};

try {
  await sql.unsafe(schema);
  await sql`
    INSERT INTO settings (id, data) VALUES (1, ${sql.json(defaults)})
    ON CONFLICT (id) DO NOTHING`;
  console.log("Base prête.");
} finally {
  await sql.end();
}
