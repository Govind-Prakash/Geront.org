import { SectionHeader } from "@/components/SectionHeader";
import { OPPORTUNITIES } from "@/data/opportunities";
import { OpportunitiesList } from "./OpportunitiesList";

export const metadata = { title: "Funding Opportunities" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Open calls"
        title="Funding Opportunities"
        description="Active grants, fellowships, awards, prizes, and accelerator programs in aging research — curated calls you can apply to, with organizers and deadlines."
        count={`${OPPORTUNITIES.length} opportunities`}
      />
      <OpportunitiesList />
    </div>
  );
}
