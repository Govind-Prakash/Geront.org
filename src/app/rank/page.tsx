import Link from "next/link";
import { Suspense } from "react";
import { buildRanking, type RankView } from "@/lib/ranking";
import { RankTable } from "./RankTable";
import { RankTop3 } from "./RankTop3";

export const metadata = {
  title: "Rank",
  description:
    "Ranking of aging researchers by contribution to the field. Lifetime, 5-year (2021–2025), and 2025 views. Alive researchers by default, deceased listed under In Memoriam.",
};

const VIEWS: {
  key: RankView;
  tab: string;
  scoreLabel: string;
  secondaryLabel: string;
  heroCaption: string;
}[] = [
  {
    key: "lifetime",
    tab: "Lifetime",
    scoreLabel: "Score",
    secondaryLabel: "Aging papers",
    heroCaption: "Lifetime score",
  },
  {
    key: "5y",
    tab: "5-Year",
    scoreLabel: "5y citations",
    secondaryLabel: "Papers (5y)",
    heroCaption: "5-year citations",
  },
  {
    key: "2025",
    tab: "2025",
    scoreLabel: "2025 citations",
    secondaryLabel: "Papers (2025)",
    heroCaption: "2025 citations",
  },
  {
    key: "memoriam",
    tab: "In Memoriam",
    scoreLabel: "Lifetime score",
    secondaryLabel: "Aging papers",
    heroCaption: "Lifetime score",
  },
];

type SP = Record<string, string | string[] | undefined>;

function viewFrom(sp: SP): RankView {
  const v = Array.isArray(sp.view) ? sp.view[0] : sp.view;
  if (v === "5y" || v === "2025" || v === "memoriam" || v === "lifetime") return v;
  return "lifetime";
}

// Page is a static shell + a Suspense boundary. Next 16 cacheComponents
// requires any searchParams access to live behind Suspense so the shell
// can be prerendered while the view-dependent body resolves at request
// time.
export default function Page({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <Suspense fallback={<RankSkeleton />}>
        <RankBody searchParamsPromise={searchParams} />
      </Suspense>
    </div>
  );
}

async function RankBody({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<SP>;
}) {
  const sp = await searchParamsPromise;
  const view = viewFrom(sp);
  const cfg = VIEWS.find((v) => v.key === view)!;
  const ranked = buildRanking(view);

  const countryCounts: Record<string, number> = {};
  for (const r of ranked) {
    const c = r.country || "Unknown";
    countryCounts[c] = (countryCounts[c] ?? 0) + 1;
  }
  const countries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  return (
    <>
      <header className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex items-baseline justify-between gap-6">
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">
            Leaderboard
          </p>
          <Link
            href="/"
            className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            ← Home
          </Link>
        </div>
        <div className="mt-2 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Rank</h1>
          <RankTop3 top={ranked.slice(0, 3)} scoreLabel={cfg.heroCaption} />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-6">
          <p className="hidden max-w-2xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400 sm:block">
            {descriptionFor(view)}
          </p>
          <span className="shrink-0 text-sm text-zinc-500 tabular-nums">
            {ranked.length.toLocaleString("en-US")} ranked
          </span>
        </div>
      </header>

      <div className="mt-6 flex flex-wrap items-center gap-6 border-b border-zinc-200 dark:border-zinc-800">
        {VIEWS.map((v) => {
          const active = v.key === view;
          return (
            <Link
              key={v.key}
              href={v.key === "lifetime" ? "/rank" : `/rank?view=${v.key}`}
              className={`-mb-px border-b-2 py-3 text-sm transition-colors ${
                active
                  ? "border-emerald-600 font-medium text-zinc-900 dark:border-emerald-400 dark:text-zinc-100"
                  : "border-transparent text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              }`}
            >
              {v.tab}
            </Link>
          );
        })}
        <Link
          href="/methodology/ranking"
          className="ml-auto py-3 text-xs text-zinc-500 underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          How this is computed →
        </Link>
      </div>

      <section className="mt-6">
        <RankTable
          ranked={ranked}
          countries={countries}
          view={view}
          scoreLabel={cfg.scoreLabel}
          secondaryLabel={cfg.secondaryLabel}
        />
      </section>
    </>
  );
}

function RankSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div className="flex items-baseline justify-between gap-6">
          <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-12 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-4">
          <div className="h-8 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="flex -space-x-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-12 w-12 rounded-xl bg-zinc-200 ring-1 ring-white dark:bg-zinc-800 dark:ring-zinc-900"
              />
            ))}
          </div>
        </div>
        <div className="mt-3 h-3 w-96 rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="mt-6 flex gap-6 border-b border-zinc-200 py-3 dark:border-zinc-800">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
      <div className="mt-6 space-y-2">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <div key={i} className="h-10 rounded bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
    </div>
  );
}

function descriptionFor(view: RankView): string {
  switch (view) {
    case "5y":
      return "Aging researchers ranked by sum of citations earned by their aging-scoped papers published 2021–2025. Favors who's driving the field right now.";
    case "2025":
      return "Aging researchers ranked by citations on their 2025 aging-scoped papers. New papers accrue citations slowly — this view has more noise than the 5-year or lifetime views.";
    case "memoriam":
      return "Deceased aging researchers, ranked by lifetime score. Rank frozen at the time their death was verified.";
    case "lifetime":
    default:
      return "Aging researchers ranked by lifetime contribution to the field. Alive researchers only; deceased under In Memoriam.";
  }
}
