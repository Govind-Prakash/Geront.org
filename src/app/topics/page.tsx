import { SectionHeader } from "@/components/SectionHeader";
import { TOPICS } from "@/data/topics";

export const metadata = { title: "Topics" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Discover"
        title="Research Topics"
        description="The taxonomy underlying the research graph. Each topic links to the researchers, labs, papers, clocks, trials, and companies working on it."
        count={`${TOPICS.length} topics`}
      />

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {TOPICS.map((t) => (
          <article
            key={t.slug}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-rose-500/60 transition-colors"
          >
            <h3 className="font-display text-2xl tracking-tight">{t.name}</h3>
            <p className="mt-1 text-sm font-medium text-rose-600 dark:text-rose-400">
              {t.tagline}
            </p>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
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
          </article>
        ))}
      </div>
    </div>
  );
}
