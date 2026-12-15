import { SectionHeader } from "@/components/SectionHeader";
import { SEMINARS } from "@/data/seminars";

export const metadata = { title: "Seminars" };

const FORMAT_COLOR: Record<string, string> = {
  "In-person": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Virtual: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Hybrid: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
};

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Events"
        title="Seminar Series"
        description="Recurring aging-field seminar series worldwide. Phase 3 adds iCal aggregation per series and an opt-in weekly email digest."
        count={`${SEMINARS.length} series`}
      />

      <div className="mt-10 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
              <th className="py-3 pr-4">Series</th>
              <th className="py-3 pr-4 hidden md:table-cell">Host</th>
              <th className="py-3 pr-4 hidden sm:table-cell">Cadence</th>
              <th className="py-3 pr-4">Format</th>
              <th className="py-3 pr-0 hidden lg:table-cell">Topics</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {SEMINARS.map((s) => (
              <tr key={s.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-4 pr-4 align-top">
                  {s.url ? (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="font-medium hover:underline"
                    >
                      {s.name}
                    </a>
                  ) : (
                    <span className="font-medium">{s.name}</span>
                  )}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                  {s.host}
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">
                  {s.cadence}
                </td>
                <td className="py-4 pr-4 align-top">
                  <span
                    className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${FORMAT_COLOR[s.format]}`}
                  >
                    {s.format}
                  </span>
                </td>
                <td className="py-4 pr-0 align-top text-zinc-600 dark:text-zinc-400 hidden lg:table-cell">
                  {s.topics}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
