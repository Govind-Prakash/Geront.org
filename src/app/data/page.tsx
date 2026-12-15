import { SectionHeader } from "@/components/SectionHeader";
import { DATASETS } from "@/data/datasets";

export const metadata = { title: "Datasets" };

const ACCESS_COLOR: Record<string, string> = {
  Open: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Controlled: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  Application: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Mixed: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Data"
        title="Aging Datasets"
        description="Public datasets with aging-relevant data — spanning bulk and single-cell omics, longitudinal cohorts, mouse interventions, and comparative species atlases."
        count={`${DATASETS.length} datasets`}
      />

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 pr-4">Dataset</th>
              <th className="py-3 pr-4 hidden md:table-cell">Modality</th>
              <th className="py-3 pr-4 hidden lg:table-cell">Size</th>
              <th className="py-3 pr-4">Access</th>
              <th className="py-3 pr-0 hidden sm:table-cell">Focus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {DATASETS.map((d) => (
              <tr key={d.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-4 pr-4 align-top">
                  {d.url ? (
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium hover:underline"
                    >
                      {d.name}
                    </a>
                  ) : (
                    <span className="font-medium">{d.name}</span>
                  )}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                  {d.modality}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden lg:table-cell">
                  {d.sampleSize}
                </td>
                <td className="py-4 pr-4 align-top">
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${ACCESS_COLOR[d.access]}`}
                  >
                    {d.access}
                  </span>
                </td>
                <td className="py-4 pr-0 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">
                  {d.focus}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
