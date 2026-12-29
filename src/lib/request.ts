import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";

/** Empreinte de l'adresse IP du visiteur (on ne stocke jamais l'IP en clair). */
export async function clientKey(prefix: string): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.SESSION_SECRET ?? "";
  return prefix + ":" + createHash("sha256").update(salt + ip).digest("hex").slice(0, 32);
}
