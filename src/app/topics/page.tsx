import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { TOPICS } from "@/data/topics";

export const metadata = { title: "Topics" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Discover"
        title="Research Topics"
        description="The taxonomy underlying the research graph. Each topic aggregates the researchers, labs, companies, trials, clocks, and datasets working on it."
        count={`${TOPICS.length} topics`}
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {TOPICS.map((t) => (
          <Link
            key={t.slug}
            href={`/topics/${t.slug}`}
            className="group block rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-rose-500/60 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-2xl tracking-tight">{t.name}</h3>
              <span className="text-zinc-400 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors text-lg leading-none">
                →
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-rose-600 dark:text-rose-400">
              {t.tagline}
            </p>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
              {t.description}
            </p>
            <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
              <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-2">
                Key people
              </div>
              <div className="flex flex-wrap gap-2">
                {t.keyPeople.map((p) => (
                  <span
                    key={p}
                    className="text-xs rounded-md bg-zinc-100 dark:bg-zinc-900 px-2 py-1 text-zinc-700 dark:text-zinc-300"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
