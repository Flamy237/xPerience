import { notFound } from "next/navigation";
import { getCode } from "@/lib/data";
import { TIER_IDS, TIER_LABELS, utcToZonedInput } from "@/lib/promo";
import CodeForm from "../../CodeForm";

export default async function EditCode({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await getCode(Number(id));
  if (!c) notFound();
  return (
    <div>
      <h1 className="mb-4 font-display text-3xl uppercase">Edit {c.code}</h1>
      <CodeForm
        tierOptions={TIER_IDS.map((t) => ({ id: t, label: TIER_LABELS[t] }))}
        values={{
          id: c.id,
          code: c.code,
          discountType: c.discountType,
          discountValue: c.discountValue,
          tiers: c.tiers,
          startsAt: utcToZonedInput(c.startsAt),
          endsAt: utcToZonedInput(c.endsAt),
          partner: c.partner ?? "",
          active: c.active,
        }}
      />
    </div>
  );
}
