import { SectionHeader } from "@/components/SectionHeader";
import { COMPANIES } from "@/data/companies";

export const metadata = { title: "Companies" };

const STAGE_COLOR: Record<string, string> = {
  Discovery: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  Preclinical: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Clinical: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Platform: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
};

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Longevity Companies"
        description="Private and public biotech companies with aging or age-related disease programs. Pipeline and financing data to be enriched from public filings in Phase 3."
        count={`${COMPANIES.length} companies`}
      />

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 pr-4">Company</th>
              <th className="py-3 pr-4 hidden sm:table-cell">HQ</th>
              <th className="py-3 pr-4 hidden md:table-cell">Founded</th>
              <th className="py-3 pr-4">Focus</th>
              <th className="py-3 pr-0">Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {COMPANIES.map((c) => (
              <tr key={c.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-4 pr-4 align-top">
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium hover:underline"
                  >
                    {c.name}
                  </a>
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">
                  {c.city}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                  {c.founded}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400">
                  {c.focus}
                </td>
                <td className="py-4 pr-0 align-top">
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${STAGE_COLOR[c.stage]}`}
                  >
                    {c.stage}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
