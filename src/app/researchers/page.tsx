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
        description="Biogerontology researchers worldwide. Search by name, country, research focus, model organism, or affiliation. Click any row to open a profile with publications, citations, and lab details."
        count={`${RESEARCHERS.length} researchers · ${countries.length} countries`}
      />

      <ResearchersSearch />
    </div>
  );
}
