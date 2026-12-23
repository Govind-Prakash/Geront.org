import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { buildLifetimeRanking, buildMemoriam } from "@/lib/ranking";
import { RankTable } from "./RankTable";

export const metadata = {
  title: "Rank",
  description:
    "Ranking of aging researchers by contribution to the field. v1 proxy formula over aging-scoped citation data. Includes country-level ranking and an In Memoriam view.",
};

export default function Page() {
  const lifetime = buildLifetimeRanking();
  const memoriam = buildMemoriam();

  const countryCounts: Record<string, number> = {};
  for (const r of lifetime) {
    const c = r.country || "Unknown";
    countryCounts[c] = (countryCounts[c] ?? 0) + 1;
  }
  const countries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <SectionHeader
        eyebrow="Leaderboard"
        title="Rank"
        description="Aging researchers ordered by contribution to the field. Lifetime view uses a v1 proxy score — the shipping formula and known limitations are documented in methodology."
        count={`${lifetime.length.toLocaleString("en-US")} ranked`}
      />

      <div className="mt-6 flex flex-wrap items-center gap-3 text-[13px]">
        <span className="rounded-full border border-emerald-300/60 bg-emerald-50 px-2.5 py-0.5 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
          v1 · lifetime · alive only
        </span>
        <Link
          href="/methodology#rank-v1"
          className="text-zinc-500 underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          How this is computed →
        </Link>
      </div>

      <ViewTabs />

      <div className="mt-6 rounded-md border border-amber-300/60 bg-amber-50 p-4 text-[13px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <strong className="font-semibold">v1 proxy score.</strong> Computed as{" "}
        <code className="font-mono text-[12px]">citedBy × (agingPaperCount / pubCount)</code>.
        No author-position, journal-IF, or per-year weighting — the per-paper
        pipeline that enables all of that is not live yet. The target formula
        (position-weighted sum of field-weighted citation impact) is spec&rsquo;d in{" "}
        <Link href="/methodology#rank-formula" className="underline underline-offset-2">
          methodology §Rank
        </Link>
        .
      </div>

      <section className="mt-10">
        <RankTable ranked={lifetime} countries={countries} />
      </section>

      <section className="mt-16">
        <div className="flex items-baseline justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              In Memoriam
            </h2>
            <p className="mt-1 text-[13px] text-zinc-500">
              Deceased researchers, listed separately. {memoriam.length} verified so far —{" "}
              <Link
                href="/methodology#rank-alive"
                className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                likely incomplete
              </Link>
              .
            </p>
          </div>
        </div>
        <ul className="mt-6 divide-y divide-zinc-100 dark:divide-zinc-900">
          {memoriam.map((r) => (
            <li key={r.slug} className="flex items-baseline gap-4 py-3">
              <span className="w-8 text-right text-zinc-400 tabular-nums">
                {r.rank}
              </span>
              <div className="flex-1">
                <Link
                  href={`/researchers/${r.slug}`}
                  className="font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                >
                  {r.name}
                </Link>
                <span className="ml-3 text-[13px] text-zinc-500">
                  {r.country} · {r.focus}
                </span>
              </div>
              <span className="text-[13px] text-zinc-500 tabular-nums">
                {r.deathDate ?? ""}
              </span>
              <span className="w-24 text-right text-[13px] tabular-nums text-zinc-600 dark:text-zinc-400">
                score {r.score.toLocaleString("en-US")}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ViewTabs() {
  return (
    <div className="mt-6 flex flex-wrap gap-1 border-b border-zinc-200 dark:border-zinc-800">
      <TabButton active>Lifetime</TabButton>
      <TabButton disabled label="Last 5 years" badge="v2" />
      <TabButton disabled label="This year" badge="v2" />
    </div>
  );
}

function TabButton({
  children,
  active,
  disabled,
  label,
  badge,
}: {
  children?: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  label?: string;
  badge?: string;
}) {
  const base =
    "relative px-4 py-2 text-sm -mb-px border-b-2 transition-colors inline-flex items-center gap-2";
  if (active) {
    return (
      <span
        className={`${base} border-emerald-600 text-zinc-900 font-medium dark:border-emerald-400 dark:text-zinc-100`}
      >
        {children ?? label}
      </span>
    );
  }
  return (
    <span
      className={`${base} border-transparent text-zinc-400 cursor-not-allowed`}
      title={
        disabled
          ? "Requires per-paper enrichment (publication year, author position). Coming in v2."
          : undefined
      }
    >
      {children ?? label}
      {badge && (
        <span className="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0 text-[10px] font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-500">
          {badge}
        </span>
      )}
    </span>
  );
}
