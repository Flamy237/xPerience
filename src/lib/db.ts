import "server-only";
import postgres from "postgres";

// Une seule connexion réutilisée (évite d'en ouvrir une à chaque rechargement en dev).
const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

export const sql =
  globalForDb.sql ??
  postgres(process.env.DATABASE_URL ?? "", {
    max: 5,
    idle_timeout: 20,
    prepare: false, // nécessaire avec le pooler de Neon
  });

if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;
