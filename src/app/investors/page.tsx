import { SectionHeader } from "@/components/SectionHeader";
import { INVESTORS } from "@/data/investors";
import { InvestorsList } from "./InvestorsList";

export const metadata = { title: "Investors" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Capital"
        title="Longevity Investors"
        description="Venture capital, angels, and family offices actively deploying into aging-biology companies."
        count={`${INVESTORS.length} investors`}
      />
      <InvestorsList />
    </div>
  );
}
