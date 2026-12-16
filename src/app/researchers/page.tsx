import { SectionHeader } from "@/components/SectionHeader";
import { RESEARCHERS } from "@/data/researchers";
import { ResearchersSearch } from "./ResearchersSearch";

export const metadata = { title: "Researchers" };

export default function Page() {
  const countries = Array.from(new Set(RESEARCHERS.map((r) => r.country)));
  const pis = RESEARCHERS.filter((r) => r.isPI).length;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Biogerontologists"
        description="Researchers publishing in dedicated aging journals. Default view shows principal investigators — toggle to “All” to include postdocs, graduate students, and collaborators. Search by name, country, focus, affiliation, or model organism."
        count={`${pis.toLocaleString()} PIs · ${RESEARCHERS.length.toLocaleString()} total · ${countries.length} countries`}
      />

      <ResearchersSearch />
    </div>
  );
}
