export type NavItem = { id: string; label: string };
export type Chapter = {
  slug: "overview" | "selection" | "ranking" | "jobs";
  number?: string;
  title: string;
  shortTitle: string;
  blurb: string;
  items: NavItem[];
};

export const CHAPTERS: Chapter[] = [
  {
    slug: "overview",
    title: "Overview",
    shortTitle: "Overview",
    blurb:
      "What this document is, how often it updates, how formulas are versioned, and how to report issues.",
    items: [
      { id: "what", label: "What this is" },
      { id: "cadence", label: "Update cadence" },
      { id: "versioning", label: "Versioning" },
      { id: "report", label: "Reporting issues" },
    ],
  },
  {
    slug: "selection",
    number: "Chapter 1",
    title: "Selecting researchers and everything else",
    shortTitle: "Selection",
    blurb:
      "Which records get into the dataset, and why. Pipelines, filters, deliberate exclusions, and hand-curated categories.",
    items: [
      { id: "researchers", label: "Researchers — the algorithmic part" },
      { id: "tiers", label: "Featured vs Extended" },
      { id: "pi", label: "Who counts as a PI" },
      { id: "citations", label: "Citation counts" },
      { id: "exclusions", label: "What's deliberately left out" },
      { id: "other", label: "Everything else is hand-curated" },
      { id: "limitations", label: "Known limitations" },
      { id: "report", label: "See something wrong?" },
    ],
  },
  {
    slug: "ranking",
    number: "Chapter 2",
    title: "Ranking researchers",
    shortTitle: "Ranking",
    blurb:
      "How contribution to the aging field is scored. Three views, country rank, the formula, special-case rules, and what's shipping vs still being designed.",
    items: [
      { id: "rank-overview", label: "What we're trying to measure" },
      { id: "rank-scope", label: "Scope — which papers count" },
      { id: "rank-views", label: "Three views: 5y, lifetime, this year" },
      { id: "rank-alive", label: "Alive-only default + In Memoriam" },
      { id: "rank-country", label: "Country rank" },
      { id: "rank-arrows", label: "Year-over-year rank change" },
      { id: "rank-formula", label: "The formula" },
      { id: "rank-v1", label: "v1 shipping formula (proxy)" },
      { id: "rank-rules", label: "Special-case rules" },
      { id: "rank-known-limits", label: "Known limitations" },
      { id: "rank-status", label: "Status & roadmap" },
    ],
  },
  {
    slug: "jobs",
    number: "Chapter 3",
    title: "Jobs — sources, filters, and the academic-source reality",
    shortTitle: "Jobs",
    blurb:
      "How /jobs is aggregated, which sources work vs which are blocked, and the honest path for academic postings (PhDs, postdocs, PI linking).",
    items: [
      { id: "jobs-current", label: "What's live today" },
      { id: "jobs-classifier", label: "Career-stage classifier" },
      { id: "jobs-filters", label: "Search and filters" },
      { id: "jobs-freshness", label: "Freshness and re-sync" },
      { id: "jobs-academic-reality", label: "Academic sources: what works, what doesn't" },
      { id: "jobs-path-d", label: "Planned Path D (curated + feed)" },
      { id: "jobs-pi-linking", label: "PI linking — the design" },
      { id: "jobs-never", label: "What we never scrape" },
      { id: "jobs-status", label: "Status & roadmap" },
    ],
  },
];

export function ChapterHeader({
  number,
  title,
  subtitle,
  draft,
}: {
  number?: string;
  title: string;
  subtitle: string;
  draft?: boolean;
}) {
  return (
    <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
      {(number || draft) && (
        <div className="flex items-baseline gap-3">
          {number && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400">
              {number}
            </span>
          )}
          {draft && (
            <span className="rounded-full border border-amber-400/50 bg-amber-100/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/10 dark:text-amber-200">
              Draft
            </span>
          )}
        </div>
      )}
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {title}
      </h1>
      <p className="mt-1 text-[14px] text-zinc-600 dark:text-zinc-400">
        {subtitle}
      </p>
    </div>
  );
}

export function Section({
  id,
  heading,
  children,
}: {
  id: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mb-3">
        {heading}
      </h2>
      {children}
    </section>
  );
}
