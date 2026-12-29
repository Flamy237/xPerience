import { TIER_IDS, TIER_LABELS } from "@/lib/promo";
import CodeForm from "../../CodeForm";

export default function NewCode() {
  return (
    <div>
      <h1 className="mb-4 font-display text-3xl uppercase">New promo code</h1>
      <CodeForm
        tierOptions={TIER_IDS.map((id) => ({ id, label: TIER_LABELS[id] }))}
        values={{ code: "", discountType: "percent", discountValue: "", tiers: [], startsAt: "", endsAt: "", partner: "", active: true }}
      />
    </div>
  );
}
