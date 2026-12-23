"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Combobox, type ComboboxOption } from "@/components/Combobox";
import type { RankedResearcher } from "@/lib/ranking";

type Props = {
  ranked: RankedResearcher[];
  countries: { name: string; count: number }[];
};

const PAGE_SIZE = 200;

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function RankTable({ ranked, countries }: Props) {
  const [country, setCountry] = useState<string>("Global");
  const [query, setQuery] = useState<string>("");
  const [limit, setLimit] = useState<number>(PAGE_SIZE);

  const countryOptions: ComboboxOption[] = useMemo(
    () => [
      { value: "Global", label: "Global", hint: ranked.length },
      ...countries.map((c) => ({
        value: c.name,
        label: c.name,
        hint: c.count,
      })),
    ],
    [countries, ranked.length]
  );

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    let list = ranked;
    if (country !== "Global") {
      list = list.filter((r) => r.country === country);
    }
    if (q) {
      list = list.filter((r) => normalize(r.name).includes(q));
    }
    return list;
  }, [ranked, country, query]);

  const displayed = filtered.slice(0, limit);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-y border-zinc-200 py-4 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-zinc-500">
            Country
          </span>
          <Combobox
            value={country}
            options={countryOptions}
            onChange={(v) => {
              setCountry(v);
              setLimit(PAGE_SIZE);
            }}
            searchPlaceholder="Filter countries"
            buttonClassName="min-w-[180px]"
          />
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <label htmlFor="rank-search" className="text-xs uppercase tracking-wider text-zinc-500">
            Search
          </label>
          <input
            id="rank-search"
            type="search"
            value={query}
            placeholder="Name"
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(PAGE_SIZE);
            }}
            className="flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <div className="text-xs text-zinc-500 tabular-nums">
          {filtered.length.toLocaleString("en-US")} researchers
          {country !== "Global" && ` in ${country}`}
          {query && ` matching "${query}"`}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-[14px]">
          <thead className="border-b border-zinc-200 text-[11px] uppercase tracking-[0.1em] text-zinc-500 dark:border-zinc-800">
            <tr>
              <th className="py-3 pr-3 font-medium text-right">Rank</th>
              <th className="py-3 pr-3 font-medium w-10">Δ</th>
              <th className="py-3 pr-3 font-medium">Researcher</th>
              <th className="py-3 pr-3 font-medium">Country</th>
              <th className="py-3 pr-3 font-medium text-right">Country Rank</th>
              <th className="py-3 pr-3 font-medium text-right">Score</th>
              <th className="py-3 pr-3 font-medium text-right">Aging papers</th>
              <th className="py-3 pr-3 font-medium text-right">Cites</th>
              <th className="py-3 pr-3 font-medium">Focus</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
            {displayed.map((r) => (
              <tr
                key={r.slug}
                className="hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
              >
                <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">
                  {r.rank}
                </td>
                <td className="py-2.5 pr-3 text-zinc-400" title="No prior snapshot yet — arrows activate after first annual freeze">
                  —
                </td>
                <td className="py-2.5 pr-3">
                  <Link
                    href={`/researchers/${r.slug}`}
                    className="font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                  >
                    {r.name}
                  </Link>
                  {r.affiliation && (
                    <div className="text-[12px] text-zinc-500 truncate max-w-[280px]">
                      {r.affiliation}
                    </div>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-zinc-600 dark:text-zinc-400">
                  {r.country}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-500">
                  {r.countryRank}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums font-medium">
                  {r.score.toLocaleString("en-US")}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-500">
                  {r.agingPaperCount ?? "—"}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-500">
                  {r.citedBy?.toLocaleString("en-US") ?? "—"}
                </td>
                <td className="py-2.5 pr-3 text-[13px] text-zinc-600 dark:text-zinc-400">
                  {r.focus}
                </td>
              </tr>
            ))}
            {displayed.length === 0 && (
              <tr>
                <td colSpan={9} className="py-8 text-center text-zinc-500">
                  No researchers match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {limit < filtered.length && (
        <div className="py-6 text-center">
          <button
            type="button"
            onClick={() => setLimit((l) => l + PAGE_SIZE)}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Show {Math.min(PAGE_SIZE, filtered.length - limit).toLocaleString("en-US")} more
            <span className="ml-2 text-zinc-400 tabular-nums">
              ({limit.toLocaleString("en-US")} / {filtered.length.toLocaleString("en-US")})
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
