import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { LABS } from "@/data/labs";
import { INSTITUTES } from "@/data/institutes";
import { RESEARCHERS } from "@/data/researchers";
import { findInstituteForLab, findResearcherByName } from "@/lib/matching";

export const metadata = { title: "Labs" };

export default function Page() {
  const rows = LABS.map((l) => {
    const institute = findInstituteForLab(l, INSTITUTES);
    // PI may be "Steve Horvath" or "Vera Gorbunova / Andrei Seluanov" — try first segment
    const primaryPi = l.pi.split("/")[0].trim();
    const researcher = findResearcherByName(primaryPi, RESEARCHERS);
    return { lab: l, institute, researcher };
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Labs"
        description="Research groups led by principal investigators — derived from the Researchers directory so every PI has a corresponding lab entry. Names default to “{Last} Lab” with specific overrides for well-known groups (Sinclair Lab, Campisi Lab, etc.). In Phase 1 OpenAlex ingestion, each lab also lists its postdocs, graduate students, and recent publications."
        count={`${LABS.length} labs (one per PI)`}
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
            {rows.map(({ lab: l, institute, researcher }) => (
              <tr key={l.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-4 pr-4 align-top">
                  <div className="font-medium">{l.name}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">
                    PI ·{" "}
                    {researcher ? (
                      <Link
                        href={`/researchers/${researcher.slug}`}
                        className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                      >
                        {l.pi}
                      </Link>
                    ) : (
                      l.pi
                    )}
                  </div>
                </td>
                <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                  {institute ? (
                    <Link
                      href={`/institutes/${institute.slug}`}
                      className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                    >
                      {l.institute}
                    </Link>
                  ) : (
                    l.institute
                  )}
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
