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
        description="Curated directory of biogerontology principal investigators, ported from geront.org/biogerontologists and enriched with ORCID, affiliation, and publication metrics from OpenAlex. Every entry is a PI who leads a research group. Phase 1 expands to ~10K via full OpenAlex ingestion — adding postdocs, graduate students, and staff scientists. Click a row to see details."
        count={`${RESEARCHERS.length} researchers · ${countries.length} countries`}
      />

      <ResearchersSearch />
    </div>
  );
}
