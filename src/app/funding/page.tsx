import { SectionHeader } from "@/components/SectionHeader";
import { FUNDING } from "@/data/funding";

export const metadata = { title: "Funding" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Data"
        title="Funding Programs"
        description="Major grant programs supporting aging and age-related disease research. Phase 4 adds live NIH RePORTER + EU CORDIS ingestion with topic/PI/institution trend visualizations."
        count={`${FUNDING.length} programs listed`}
      />

      <div className="mt-10 space-y-5">
        {FUNDING.map((f) => (
          <article
            key={f.slug}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-indigo-500/60 transition-colors"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                {f.url ? (
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-display text-2xl tracking-tight hover:underline"
                  >
                    {f.name}
                  </a>
                ) : (
                  <h3 className="font-display text-2xl tracking-tight">{f.name}</h3>
                )}
                <div className="mt-1 text-sm text-zinc-500">
                  {f.funder} · {f.region}
                </div>
              </div>
              <span className="text-xs text-zinc-500 rounded bg-zinc-100 dark:bg-zinc-900 px-2 py-1">
                {f.typicalAward}
              </span>
            </div>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {f.scope}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
