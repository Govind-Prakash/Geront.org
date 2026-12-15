import { SectionHeader } from "@/components/SectionHeader";
import { LABS } from "@/data/labs";

export const metadata = { title: "Labs" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Labs"
        description="Research groups led by principal investigators in the aging field. For v1 a curated set; in Phase 1 the full set will be auto-derived from OpenAlex co-authorship clusters."
        count={`${LABS.length} labs listed`}
      />

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 pr-4">Lab</th>
              <th className="py-3 pr-4 hidden md:table-cell">Institute</th>
              <th className="py-3 pr-4 hidden lg:table-cell">Models</th>
              <th className="py-3 pr-0">Focus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {LABS.map((l) => (
              <tr key={l.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-4 pr-4 align-top">
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">PI · {l.pi}</div>
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                  {l.institute}
                  <div className="text-xs text-zinc-500 mt-0.5">{l.country}</div>
                </td>
                <td className="py-4 pr-4 align-top hidden lg:table-cell">
                  <div className="flex flex-wrap gap-1">
                    {l.models.map((m) => (
                      <span
                        key={m}
                        className="text-[11px] rounded bg-zinc-100 dark:bg-zinc-900 px-2 py-0.5 text-zinc-700 dark:text-zinc-300"
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-4 pr-0 align-top text-zinc-600 dark:text-zinc-400">
                  {l.focus}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
