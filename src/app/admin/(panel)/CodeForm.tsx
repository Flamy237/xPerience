"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveCode } from "../actions";

export type CodeFormValues = {
  id?: number;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number | "";
  tiers: string[]; // vide = tous
  startsAt: string; // datetime-local, heure d'Ottawa
  endsAt: string;
  partner: string;
  active: boolean;
};

export default function CodeForm({ values, tierOptions }: { values: CodeFormValues; tierOptions: { id: string; label: string }[] }) {
  const [state, action, pending] = useActionState(saveCode, undefined);
  const allTiers = values.tiers.length === 0;
  return (
    <form action={action} className="panel space-y-4 bg-white p-5">
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <label className="block">
        <span className="text-sm font-bold">Code (must be the same in Eventbrite)</span>
        <input name="code" defaultValue={values.code} required maxLength={40} className="mt-1 w-full border-3 border-navy px-3 py-2 uppercase" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold">Discount type</span>
          <select name="discountType" defaultValue={values.discountType} className="mt-1 w-full border-3 border-navy px-3 py-2">
            <option value="percent">Percentage (%)</option>
            <option value="fixed">Fixed amount ($)</option>
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold">Discount value</span>
          <input name="discountValue" defaultValue={values.discountValue} required type="number" min="0.01" step="0.01" className="mt-1 w-full border-3 border-navy px-3 py-2" />
        </label>
      </div>
      <fieldset>
        <legend className="text-sm font-bold">Valid for</legend>
        <div className="mt-1 flex flex-wrap gap-4">
          {tierOptions.map((t) => (
            <label key={t.id} className="flex items-center gap-2">
              <input type="checkbox" name="tiers" value={t.id} defaultChecked={allTiers || values.tiers.includes(t.id)} />
              {t.label}
            </label>
          ))}
        </div>
        <p className="text-xs opacity-70">All ticked = every ticket.</p>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold">Starts (Ottawa time, optional)</span>
          <input name="startsAt" type="datetime-local" defaultValue={values.startsAt} className="mt-1 w-full border-3 border-navy px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm font-bold">Ends (Ottawa time, optional)</span>
          <input name="endsAt" type="datetime-local" defaultValue={values.endsAt} className="mt-1 w-full border-3 border-navy px-3 py-2" />
        </label>
      </div>
      <label className="block">
        <span className="text-sm font-bold">Partner (artist or promoter, optional)</span>
        <input name="partner" defaultValue={values.partner} maxLength={80} className="mt-1 w-full border-3 border-navy px-3 py-2" />
      </label>
      <label className="flex items-center gap-2 font-bold">
        <input type="checkbox" name="active" defaultChecked={values.active} /> Active
      </label>
      <div className="flex items-center gap-4">
        <button disabled={pending} className="border-3 border-navy bg-navy px-5 py-2 font-bold uppercase text-white disabled:opacity-50">
          {pending ? "Saving…" : "Save code"}
        </button>
        <Link href="/admin" className="underline">Cancel</Link>
        {state?.error && <span className="font-bold text-poster-red">{state.error}</span>}
      </div>
    </form>
  );
}
