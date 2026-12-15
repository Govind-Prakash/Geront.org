import { SectionHeader } from "@/components/SectionHeader";
import { TRIALS } from "@/data/trials";

export const metadata = { title: "Clinical Trials" };

const STATUS_COLOR: Record<string, string> = {
  Recruiting: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Active: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  Planned: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Completed: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  "Enrolling by invitation": "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
};

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Data"
        title="Clinical Trials"
        description="Notable geroscience and age-related clinical trials — spanning senolytics, mTOR inhibition, NAD+ precursors, metformin, SGLT2 inhibitors, and GLP-1 agonists. Full ClinicalTrials.gov integration ships in Phase 3."
        count={`${TRIALS.length} trials listed`}
      />

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 pr-4">Trial</th>
              <th className="py-3 pr-4 hidden md:table-cell">Intervention</th>
              <th className="py-3 pr-4">Phase</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-0 hidden lg:table-cell">Sponsor / Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {TRIALS.map((t) => (
              <tr key={t.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-4 pr-4 align-top">
                  <div className="font-medium">{t.name}</div>
                  {t.nctId && (
                    <div className="text-xs text-zinc-500 mt-0.5 font-mono">
                      {t.nctId}
                    </div>
                  )}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                  {t.intervention}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400">
                  {t.phase}
                </td>
                <td className="py-4 pr-4 align-top">
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${STATUS_COLOR[t.status]}`}
                  >
                    {t.status}
                  </span>
                </td>
                <td className="py-4 pr-0 align-top text-zinc-600 dark:text-zinc-400 hidden lg:table-cell">
                  <div>{t.sponsor}</div>
                  <div className="text-xs text-zinc-500 mt-1">{t.outcome}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
