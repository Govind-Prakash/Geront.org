import { SectionHeader } from "@/components/SectionHeader";
import { CLOCKS } from "@/data/clocks";

export const metadata = { title: "Aging Clocks" };

export default function Page() {
  const sorted = [...CLOCKS].sort((a, b) => b.year - a.year);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Data"
        title="Aging Clocks Registry"
        description="Published aging clocks that estimate chronological or biological age from DNA methylation, proteomic, metabolomic, or inflammatory signals. Used increasingly as surrogate endpoints in intervention trials."
        count={`${CLOCKS.length} clocks indexed`}
      />

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 pr-4">Clock</th>
              <th className="py-3 pr-4 hidden sm:table-cell">Year</th>
              <th className="py-3 pr-4 hidden md:table-cell">Modality</th>
              <th className="py-3 pr-4 hidden lg:table-cell">Tissue</th>
              <th className="py-3 pr-0">Purpose</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {sorted.map((c) => (
              <tr key={c.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-4 pr-4 align-top">
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{c.authors}</div>
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">
                  {c.year}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                  {c.modality}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden lg:table-cell">
                  {c.tissue}
                </td>
                <td className="py-4 pr-0 align-top text-zinc-600 dark:text-zinc-400">
                  {c.purpose}
                  <div className="text-xs text-zinc-500 mt-1 italic">
                    {c.reference}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
