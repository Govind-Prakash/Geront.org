import { SectionHeader } from "@/components/SectionHeader";
import { RESEARCHERS } from "@/data/researchers";
import { ResearchersSearch } from "./ResearchersSearch";

export const metadata = { title: "Researchers" };

export default function Page() {
  const countries = Array.from(new Set(RESEARCHERS.map((r) => r.country)));

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Biogerontologists"
        description="Curated directory of biogerontology researchers worldwide, ported from geront.org/biogerontologists. In Phase 1 this will be auto-expanded to ~10,000+ via OpenAlex ingestion with ORCID-based claim flow for self-edits."
        count={`${RESEARCHERS.length} researchers · ${countries.length} countries`}
      />

      <ResearchersSearch />
    </div>
  );
}
