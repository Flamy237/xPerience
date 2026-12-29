"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkCredentials, endSession, requireAdmin, startSession } from "@/lib/auth";
import {
  createCode,
  deleteCode,
  findCode,
  getSettings,
  hitLimit,
  saveSettings,
  setCodeActive,
  updateCode,
  type CodeInput,
  type Settings,
} from "@/lib/data";
import { isTierId, normalizeCode, TIER_IDS, zonedInputToUtc, type TierStatus } from "@/lib/promo";
import { clientKey } from "@/lib/request";

export type FormState = { error?: string; ok?: string } | undefined;

export async function login(_: FormState, form: FormData): Promise<FormState> {
  if (!(await hitLimit(await clientKey("login"), 5, 900))) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }
  const ok = await checkCredentials(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
  if (!ok) return { error: "Wrong email or password." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

function readCode(form: FormData): CodeInput | string {
  const code = normalizeCode(form.get("code"));
  if (!code) return "Code: 2 to 40 characters, letters, numbers, - or _ only.";
  const discountType = form.get("discountType") === "fixed" ? "fixed" : "percent";
  const discountValue = Number(String(form.get("discountValue") ?? "").replace(",", "."));
  if (!Number.isFinite(discountValue) || discountValue <= 0) return "The discount must be greater than 0.";
  if (discountType === "percent" && discountValue > 100) return "A percentage can't be over 100.";
  const tiers = form.getAll("tiers").filter(isTierId);
  const startsAt = zonedInputToUtc(String(form.get("startsAt") ?? ""));
  const endsAt = zonedInputToUtc(String(form.get("endsAt") ?? ""));
  if (startsAt && endsAt && endsAt <= startsAt) return "The end date must be after the start date.";
  const partner = String(form.get("partner") ?? "").trim().slice(0, 80) || null;
  return {
    code,
    discountType,
    discountValue,
    tiers: tiers.length === TIER_IDS.length ? [] : tiers,
    startsAt,
    endsAt,
    partner,
    active: form.get("active") === "on",
  };
}

export async function saveCode(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const input = readCode(form);
  if (typeof input === "string") return { error: input };
  const id = Number(form.get("id") ?? 0);
  const existing = await findCode(input.code);
  if (existing && existing.id !== id) return { error: `The code ${input.code} already exists.` };
  if (id) await updateCode(id, input);
  else await createCode(input);
  revalidatePath("/admin");
  redirect("/admin");
}

export async function toggleCode(form: FormData) {
  await requireAdmin();
  await setCodeActive(Number(form.get("id")), form.get("active") === "true");
  revalidatePath("/admin");
}

export async function removeCode(form: FormData) {
  await requireAdmin();
  await deleteCode(Number(form.get("id")));
  revalidatePath("/admin");
}

export async function updateSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const current = await getSettings();
  const eventbriteUrl = String(form.get("eventbriteUrl") ?? "").trim();
  try {
    const u = new URL(eventbriteUrl);
    if (u.protocol !== "https:") throw new Error();
  } catch {
    return { error: "The Eventbrite link must start with https://" };
  }
  const tiers = { ...current.tiers };
  for (const id of TIER_IDS) {
    const price = Number(String(form.get(`price_${id}`) ?? "").replace(",", "."));
    if (!Number.isFinite(price) || price < 0) return { error: "Prices must be numbers of 0 or more." };
    const status = String(form.get(`status_${id}`)) as TierStatus;
    tiers[id] = { price, status: ["on_sale", "sold_out", "soon"].includes(status) ? status : "soon" };
  }
  const next: Settings = { ...current, eventbriteUrl, tiers };
  await saveSettings(next);
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: "Saved." };
}
