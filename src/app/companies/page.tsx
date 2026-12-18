import { SectionHeader } from "@/components/SectionHeader";
import { COMPANIES } from "@/data/companies";
import { CompaniesList } from "./CompaniesList";

export const metadata = { title: "Companies" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Longevity Companies"
        description="Longevity biotech companies working on aging and age-related disease — from early discovery to clinical-stage programs."
        count={`${COMPANIES.length} companies`}
      />
      <CompaniesList />
    </div>
  );
}
