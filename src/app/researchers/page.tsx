import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { Suspense } from "react";
import { SectionHeader } from "@/components/SectionHeader";
import { RESEARCHERS } from "@/data/researchers";
import { ResearchersSearch } from "./ResearchersSearch";

// Read extended count at build time (file-size-only would drift; parse is
// one-off during SSG). Direct `import` of this 177k-record JSON crashes
// the TS checker trying to infer a huge literal type.
const EXTENDED_COUNT = (
  JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), "src/data/researchers-extended.json"),
      "utf8"
    )
  ) as unknown[]
).length;

export const metadata = { title: "Researchers" };

export default function Page() {
  const countries = Array.from(new Set(RESEARCHERS.map((r) => r.country)));
  const pis = RESEARCHERS.filter((r) => r.isPI).length;
  const total = RESEARCHERS.length + EXTENDED_COUNT;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Biogerontologists"
        description="Researchers publishing in dedicated aging journals. Default view shows all researchers. Toggle to “PIs” to filter down to principal investigators. Search by name, country, focus, affiliation, or model organism."
        count={`${pis.toLocaleString()} PIs · ${RESEARCHERS.length.toLocaleString()} total · ${countries.length} countries`}
      />

      <div className="mt-4 text-xs text-zinc-500">
        Can&rsquo;t find someone?{" "}
        <Link
          href="/researchers/all"
          className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          Search the full corpus of {total.toLocaleString()} researchers →
        </Link>
      </div>

      {/* useSearchParams() inside ResearchersSearch reads request-time URL
         data, which Next.js 16 strict mode requires to be inside a Suspense
         boundary so the prerender can emit a fallback. */}
      <Suspense fallback={<div className="mt-10 h-10 animate-pulse rounded-md bg-zinc-100 dark:bg-zinc-900" />}>
        <ResearchersSearch />
      </Suspense>
    </div>
  );
}
