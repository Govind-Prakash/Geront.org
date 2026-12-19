import { Suspense } from "react";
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

      {/* useSearchParams() inside ResearchersSearch reads request-time URL
         data, which Next.js 16 strict mode requires to be inside a Suspense
         boundary so the prerender can emit a fallback. */}
      <Suspense fallback={<div className="mt-10 h-10 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900" />}>
        <ResearchersSearch />
      </Suspense>
    </div>
  );
}
