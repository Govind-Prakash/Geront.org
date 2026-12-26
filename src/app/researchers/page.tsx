import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { Suspense } from "react";
import { RESEARCHERS_LIST as RESEARCHERS } from "@/data/researchers-list";
import { ResearchersSearch } from "./ResearchersSearch";
import { TopResearchersStack } from "./TopResearchersStack";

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
      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
        <div className="flex items-baseline justify-between gap-6">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">
            People
          </p>
          <Link
            href="/"
            className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            ← Home
          </Link>
        </div>
        <div className="mt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            Biogerontologists
          </h1>
          <TopResearchersStack />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-6">
          <p className="hidden sm:block max-w-2xl text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Researchers publishing in dedicated aging journals. Default view shows all researchers.
            Toggle to &ldquo;PIs&rdquo; to filter down to principal investigators. Search by name,
            country, focus, affiliation, or model organism.
          </p>
          <span className="shrink-0 text-sm text-zinc-500 tabular-nums">
            {`${pis.toLocaleString()} PIs · ${RESEARCHERS.length.toLocaleString()} total · ${countries.length} countries`}
          </span>
        </div>
      </header>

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
