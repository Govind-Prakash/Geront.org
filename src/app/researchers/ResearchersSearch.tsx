"use client";

import { useMemo, useState } from "react";
import { RESEARCHERS } from "@/data/researchers";

export function ResearchersSearch() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return RESEARCHERS;
    return RESEARCHERS.filter((r) => {
      const hay = `${r.name} ${r.country} ${r.focus} ${r.model}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  const byCountry = useMemo(() => {
    return filtered.reduce<Record<string, typeof RESEARCHERS>>((acc, r) => {
      (acc[r.country] ??= []).push(r);
      return acc;
    }, {});
  }, [filtered]);

  const countries = useMemo(() => Object.keys(byCountry).sort(), [byCountry]);

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, country, focus, or model organism — e.g. “Horvath”, “C. elegans”, “Germany”, “senescence”"
              aria-label="Search researchers"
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
            {filtered.length} / {RESEARCHERS.length}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">
          No researchers match <span className="font-mono">&ldquo;{query}&rdquo;</span>.
          Try a different term — a name, country, topic, or model organism.
        </div>
      ) : (
        <div className="mt-6 space-y-10">
          {countries.map((country) => (
            <section key={country}>
              <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3 flex items-baseline justify-between">
                <span>
                  <Highlight text={country} query={query} />
                </span>
                <span className="text-zinc-400">{byCountry[country].length}</span>
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                    {byCountry[country].map((r) => (
                      <tr key={r.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                        <td className="py-3 pr-4 align-top font-medium w-1/3">
                          <a
                            href={`https://scholar.google.com/scholar?q=${encodeURIComponent(r.name)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2"
                            title={`Search ${r.name} on Google Scholar`}
                          >
                            <Highlight text={r.name} query={query} />
                            <svg
                              aria-hidden
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              className="h-3 w-3 opacity-40 shrink-0"
                            >
                              <path d="M12.75 2a.75.75 0 0 0 0 1.5h2.69L8.22 10.72a.75.75 0 1 0 1.06 1.06L16.5 4.56v2.69a.75.75 0 0 0 1.5 0v-4.5a.75.75 0 0 0-.75-.75h-4.5zM4.75 4A2.75 2.75 0 0 0 2 6.75v8.5A2.75 2.75 0 0 0 4.75 18h8.5A2.75 2.75 0 0 0 16 15.25v-3.5a.75.75 0 0 0-1.5 0v3.5c0 .69-.56 1.25-1.25 1.25h-8.5c-.69 0-1.25-.56-1.25-1.25v-8.5c0-.69.56-1.25 1.25-1.25h3.5a.75.75 0 0 0 0-1.5h-3.5z" />
                            </svg>
                          </a>
                        </td>
                        <td className="py-3 pr-4 align-top text-zinc-600 dark:text-zinc-400 w-1/2">
                          <Highlight text={r.focus} query={query} />
                        </td>
                        <td className="py-3 pr-0 align-top text-zinc-500 text-xs hidden sm:table-cell whitespace-nowrap">
                          <Highlight text={r.model} query={query} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const q = query.trim();
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-amber-200 dark:bg-amber-800 text-inherit rounded px-0.5">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}
