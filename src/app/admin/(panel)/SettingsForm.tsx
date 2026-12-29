"use client";

import { useActionState } from "react";
import { updateSettings } from "../actions";

type Tier = { id: string; label: string; price: number; status: string };

export default function SettingsForm({ eventbriteUrl, tiers }: { eventbriteUrl: string; tiers: Tier[] }) {
  const [state, action, pending] = useActionState(updateSettings, undefined);
  return (
    <form action={action} className="panel space-y-4 bg-white p-5">
      <label className="block">
        <span className="text-sm font-bold">Eventbrite event link</span>
        <input name="eventbriteUrl" defaultValue={eventbriteUrl} required type="url" className="mt-1 w-full border-3 border-navy px-3 py-2" />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.id} className="border-3 border-navy p-3">
            <div className="font-display text-xl uppercase">{t.label}</div>
            <label className="mt-2 block text-sm font-bold">
              Price
              <input name={`price_${t.id}`} defaultValue={t.price} type="number" min="0" step="0.01" className="mt-1 w-full border-2 border-navy px-2 py-1" />
            </label>
            <label className="mt-2 block text-sm font-bold">
              Status
              <select name={`status_${t.id}`} defaultValue={t.status} className="mt-1 w-full border-2 border-navy px-2 py-1">
                <option value="on_sale">On sale</option>
                <option value="sold_out">Sold out</option>
                <option value="soon">Coming soon</option>
              </select>
            </label>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4">
        <button disabled={pending} className="border-3 border-navy bg-navy px-5 py-2 font-bold uppercase text-white disabled:opacity-50">
          {pending ? "Saving…" : "Save"}
        </button>
        {state?.error && <span className="font-bold text-poster-red">{state.error}</span>}
        {state?.ok && <span className="font-bold text-green-700">{state.ok}</span>}
      </div>
    </form>
  );
}
