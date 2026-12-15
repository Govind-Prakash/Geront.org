import { SectionHeader } from "@/components/SectionHeader";
import { RESEARCHERS } from "@/data/researchers";

export const metadata = { title: "Researchers" };

export default function Page() {
  const byCountry = RESEARCHERS.reduce<Record<string, typeof RESEARCHERS>>(
    (acc, r) => {
      (acc[r.country] ??= []).push(r);
      return acc;
    },
    {}
  );
  const countries = Object.keys(byCountry).sort();

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Biogerontologists"
        description="Curated directory of biogerontology researchers worldwide, ported from geront.org/biogerontologists. In Phase 1 this will be auto-expanded to ~10,000+ via OpenAlex ingestion with ORCID-based claim flow for self-edits."
        count={`${RESEARCHERS.length} researchers · ${countries.length} countries`}
      />

      <div className="mt-10 space-y-10">
        {countries.map((country) => (
          <section key={country}>
            <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3 flex items-baseline justify-between">
              <span>{country}</span>
              <span className="text-zinc-400">
                {byCountry[country].length}
              </span>
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                  {byCountry[country].map((r) => (
                    <tr
                      key={r.slug}
                      className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                    >
                      <td className="py-3 pr-4 align-top font-medium w-1/3">
                        {r.name}
                      </td>
                      <td className="py-3 pr-4 align-top text-zinc-600 dark:text-zinc-400 w-1/2">
                        {r.focus}
                      </td>
                      <td className="py-3 pr-0 align-top text-zinc-500 text-xs hidden sm:table-cell whitespace-nowrap">
                        {r.model}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
