"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Lab } from "@/data/labs";
import { normalizeSearch, tokenize, matchesTokens } from "@/lib/search-text";

type Props = {
  labs: Lab[];
  // Precomputed server-side: lab.slug → researcher.slug (if PI is in our researcher list)
  piSlugByLab: Record<string, string>;
  // Precomputed server-side: lowercased institute-name → institute slug
  instituteSlugByName: Record<string, string>;
};

const PAGE_SIZE = 100;

export function LabsList({ labs, piSlugByLab, instituteSlugByName }: Props) {
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const tokens = tokenize(query);
    if (!tokens.length) return labs;
    return labs.filter((l) => {
      const hay = normalizeSearch(
        `${l.name} ${l.pi} ${l.institute} ${l.country} ${l.focus} ${l.models.join(" ")}`
      );
      return matchesTokens(hay, tokens);
    });
  }, [query, labs]);

  const shown = filtered.slice(0, visible);
  const hasMore = filtered.length > visible;

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="Search by lab, PI, institute, country, or focus"
              aria-label="Search labs"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-0.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                Clear
              </button>
            )}
          </div>
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {Math.min(visible, filtered.length).toLocaleString()} / {filtered.length.toLocaleString()} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">
          No labs match <span className="font-mono">&ldquo;{query}&rdquo;</span>.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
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
              {shown.map((l) => {
                const piSlug = piSlugByLab[l.slug];
                const instituteSlug = instituteSlugByName[(l.institute || "").toLowerCase()];
                return (
                  <tr key={l.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                    <td className="py-4 pr-4 align-top">
                      <div className="font-medium">{l.name}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">
                        PI ·{" "}
                        {piSlug ? (
                          <Link
                            href={`/researchers/${piSlug}`}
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
                      {instituteSlug ? (
                        <Link
                          href={`/institutes/${instituteSlug}`}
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
                        {l.models.slice(0, 4).map((m) => (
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
                );
              })}
            </tbody>
          </table>

          {hasMore && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                Show {Math.min(PAGE_SIZE, filtered.length - visible).toLocaleString()} more
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
