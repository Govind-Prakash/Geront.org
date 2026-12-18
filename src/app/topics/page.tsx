import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { TOPICS } from "@/data/topics";
import { RESEARCHERS } from "@/data/researchers";
import { matchResearchersByTopic } from "@/lib/matching";

export const metadata = { title: "Topics" };

export default function Page() {
  // Compute researcher count per topic
  const counts = TOPICS.map((t) => {
    const n = matchResearchersByTopic(RESEARCHERS, t.slug, t.name, t.niche).length;
    return { ...t, count: n };
  }).sort((a, b) => b.count - a.count);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Discover"
        title="Research Topics"
        description="Major areas of aging research. Each topic links to the researchers, labs, companies, trials, clocks, and datasets working on it — ranked by citations."
        count={`${TOPICS.length} topics`}
      />

      <div className="mt-10 grid gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-3">
        {counts.map((t) => (
          <Link
            key={t.slug}
            href={`/topics/${t.slug}`}
            className="group block bg-white dark:bg-zinc-950 p-5 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="text-base font-semibold tracking-tight">{t.name}</h3>
              {t.count > 0 && (
                <span className="text-xs text-zinc-500 tabular-nums shrink-0">
                  {t.count.toLocaleString()}
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-zinc-500">{t.tagline}</p>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
              {t.description}
            </p>
            <div className="mt-3 text-xs text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 inline-flex items-center gap-1">
              {t.count > 0 ? "researchers →" : "explore →"}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
