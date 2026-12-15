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
        description="Curated directory of biogerontology researchers worldwide, ported from geront.org/biogerontologists and enriched with ORCID, affiliation, and publication metrics from OpenAlex. Click a row to see details. Phase 1 expands this to ~10,000+ via full OpenAlex ingestion with ORCID claim flow."
        count={`${RESEARCHERS.length} researchers · ${countries.length} countries`}
      />

      <ResearchersSearch />
    </div>
  );
}
