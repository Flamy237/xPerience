import Link from "next/link";
import { siteUrl } from "@/content/event";
import { getSettings, getTotalClicks, listCodes } from "@/lib/data";
import { TIER_IDS, TIER_LABELS } from "@/lib/promo";
import { removeCode, toggleCode } from "../actions";
import SettingsForm from "./SettingsForm";

const ottawa = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", dateStyle: "medium", timeStyle: "short" });

export default async function Dashboard() {
  const [settings, codes, totalClicks] = await Promise.all([getSettings(), listCodes(), getTotalClicks()]);
  const fmt = (n: number) => new Intl.NumberFormat("en-CA", { style: "currency", currency: settings.currency }).format(n);

  return (
    <div className="space-y-10">
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["Clicks to Eventbrite", totalClicks],
          ["Promo codes", codes.length],
          ["Code validations", codes.reduce((s, c) => s + c.validations, 0)],
        ].map(([label, value]) => (
          <div key={label} className="panel bg-white p-4">
            <div className="text-xs font-bold uppercase tracking-widest opacity-60">{label}</div>
            <div className="font-display text-4xl">{value}</div>
          </div>
        ))}
      </section>
      <p className="text-sm opacity-70">Real ticket sales per code are in your Eventbrite dashboard.</p>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-3xl uppercase">Promo codes</h2>
          <Link href="/admin/codes/new" className="border-3 border-navy bg-lime px-4 py-1 font-bold uppercase">+ New code</Link>
        </div>
        <div className="panel overflow-x-auto bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b-3 border-navy bg-navy text-white">
              <tr>
                <th className="p-3">Code</th>
                <th className="p-3">Discount</th>
                <th className="p-3">Tickets</th>
                <th className="p-3">Valid</th>
                <th className="p-3">Partner</th>
                <th className="p-3 text-right">Validations</th>
                <th className="p-3 text-right">Clicks</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {codes.length === 0 && (
                <tr><td colSpan={8} className="p-4 text-center opacity-70">No codes yet.</td></tr>
              )}
              {codes.map((c) => (
                <tr key={c.id} className={`border-b border-navy/20 ${c.active ? "" : "opacity-50"}`}>
                  <td className="p-3 font-bold">
                    {c.code}
                    <div className="text-xs font-normal opacity-70 break-all">{siteUrl}/?code={c.code}#tickets</div>
                  </td>
                  <td className="p-3">{c.discountType === "percent" ? `${c.discountValue}%` : fmt(c.discountValue)}</td>
                  <td className="p-3">{c.tiers.length ? c.tiers.map((t) => TIER_LABELS[t]).join(", ") : "All"}</td>
                  <td className="p-3 text-xs">
                    {c.startsAt ? `From ${ottawa.format(c.startsAt)}` : "Now"}
                    <br />
                    {c.endsAt ? `To ${ottawa.format(c.endsAt)}` : "No end"}
                  </td>
                  <td className="p-3">{c.partner ?? "—"}</td>
                  <td className="p-3 text-right font-bold">{c.validations}</td>
                  <td className="p-3 text-right font-bold">{c.clicks}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/codes/${c.id}`} className="underline">Edit</Link>
                      <form action={toggleCode}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="active" value={String(!c.active)} />
                        <button className="underline">{c.active ? "Disable" : "Enable"}</button>
                      </form>
                      <form action={removeCode}>
                        <input type="hidden" name="id" value={c.id} />
                        <button className="text-poster-red underline">Delete</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-display text-3xl uppercase">Tickets and Eventbrite</h2>
        <SettingsForm
          eventbriteUrl={settings.eventbriteUrl}
          tiers={TIER_IDS.map((id) => ({ id, label: TIER_LABELS[id], ...settings.tiers[id] }))}
        />
      </section>
    </div>
  );
}
