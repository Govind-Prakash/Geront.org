"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Combobox, type ComboboxOption } from "@/components/Combobox";
import type { RankedResearcher, RankView } from "@/lib/ranking";

type Props = {
  ranked: RankedResearcher[];
  countries: { name: string; count: number }[];
  view: RankView;
  scoreLabel: string;
  secondaryLabel: string;
};

const PAGE_SIZE = 50;

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

// Top-3 highlight is handled by the squircle stack beside the H1.
// Table rank cells stay uniform to keep the leaderboard unadorned.

export function RankTable({ ranked, countries, view, scoreLabel, secondaryLabel }: Props) {
  const [country, setCountry] = useState<string>("Global");
  const [query, setQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);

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
    if (country !== "Global") list = list.filter((r) => r.country === country);
    if (q) list = list.filter((r) => normalize(r.name).includes(q));
    return list;
  }, [ranked, country, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const exportCsv = useCallback(() => {
    const header = [
      "rank",
      "country_rank",
      "name",
      "country",
      "affiliation",
      "focus",
      "aging_papers",
      "citations",
      "score",
      scoreLabel.toLowerCase().replace(/\s+/g, "_"),
    ].join(",");
    const esc = (v: unknown) => {
      if (v == null) return "";
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const rows = filtered.map((r) =>
      [
        r.rank,
        r.countryRank,
        esc(r.name),
        esc(r.country),
        esc(r.affiliation ?? ""),
        esc(r.focus),
        r.agingPaperCount ?? "",
        r.citedBy ?? "",
        r.score,
        r.secondary,
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = country === "Global" ? "global" : country.toLowerCase().replace(/\s+/g, "-");
    a.download = `geront-rank-${view}-${slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered, view, country, scoreLabel]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-y border-zinc-200 py-4 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-zinc-500">Country</span>
          <Combobox
            value={country}
            options={countryOptions}
            onChange={(v) => {
              setCountry(v);
              setPage(1);
            }}
            searchPlaceholder="Filter countries"
            buttonClassName="min-w-[180px]"
          />
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <input
            type="search"
            value={query}
            placeholder="Search name"
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-md border border-zinc-300 bg-white px-3 py-1 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>

        <span className="text-xs text-zinc-500 tabular-nums">
          {filtered.length.toLocaleString("en-US")}
          {country !== "Global" && ` in ${country}`}
        </span>

        <button
          type="button"
          onClick={exportCsv}
          className="rounded-md border border-zinc-300 px-3 py-1 text-xs text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
          title="Download current view as CSV"
        >
          Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-[14px]">
          <thead className="border-b border-zinc-200 text-[11px] uppercase tracking-[0.1em] text-zinc-500 dark:border-zinc-800">
            <tr>
              <th className="py-3 pr-3 font-medium text-right w-12">#</th>
              <th className="py-3 pr-3 font-medium text-left">Researcher</th>
              <th className="py-3 pr-3 font-medium text-left">Country</th>
              <th className="py-3 pr-3 font-medium text-right hidden md:table-cell">
                {secondaryLabel}
              </th>
              <th className="py-3 pr-3 font-medium text-right hidden lg:table-cell">Citations</th>
              <th className="py-3 pr-3 font-medium text-right">{scoreLabel}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
            {pageRows.map((r) => (
              <tr key={r.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-400">
                  {r.rank}
                </td>
                <td className="py-2.5 pr-3">
                  <Link
                    href={`/researchers/${r.slug}`}
                    className="font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                  >
                    {r.name}
                  </Link>
                  {r.affiliation && (
                    <div className="text-[12px] text-zinc-500 truncate max-w-[300px]">
                      {r.affiliation}
                    </div>
                  )}
                </td>
                <td className="py-2.5 pr-3 text-zinc-600 dark:text-zinc-400">
                  <span>{r.country}</span>
                  <span className="ml-1.5 text-[11px] tabular-nums text-zinc-400">
                    #{r.countryRank}
                  </span>
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-500 hidden md:table-cell">
                  {r.secondary.toLocaleString("en-US")}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-500 hidden lg:table-cell">
                  {r.citedBy?.toLocaleString("en-US") ?? "—"}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums font-medium text-zinc-900 dark:text-zinc-100">
                  {r.score.toLocaleString("en-US")}
                </td>
              </tr>
            ))}
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center text-zinc-500">
                  No researchers match this filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        total={filtered.length}
        onPage={setPage}
      />
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  total,
  onPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPage: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const windowSize = 2;
  const pages: (number | "…")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - windowSize && i <= page + windowSize)) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "…") {
      pages.push("…");
    }
  }
  return (
    <nav className="mt-8 flex items-center justify-between gap-3 text-sm" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="rounded-md border border-zinc-300 px-3 py-1.5 text-zinc-700 enabled:hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:enabled:hover:bg-zinc-900"
      >
        ← Prev
      </button>
      <div className="flex items-center gap-1">
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className="px-1.5 text-zinc-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPage(p)}
              className={`min-w-[2rem] rounded px-2 py-1 tabular-nums ${
                p === page
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
              }`}
            >
              {p}
            </button>
          )
        )}
      </div>
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className="rounded-md border border-zinc-300 px-3 py-1.5 text-zinc-700 enabled:hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:enabled:hover:bg-zinc-900"
      >
        Next →
      </button>
      <span className="hidden sm:inline text-xs tabular-nums text-zinc-500">
        {total.toLocaleString("en-US")} researchers
      </span>
    </nav>
  );
}
