"use client";

import { useMemo, useState } from "react";
import { JOURNALS, type Journal } from "@/data/journals";

function hostOf(url?: string) {
  if (!url) return "";
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

export function JournalsList() {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return JOURNALS;
    return JOURNALS.filter((j) => {
      const hay = `${j.name} ${j.publisher ?? ""} ${j.focus ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search journal name, publisher, or focus"
              aria-label="Search journals"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Clear</button>
            )}
          </div>
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString()} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">No journals match <span className="font-mono">&ldquo;{query}&rdquo;</span>.</div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3 pr-4">Journal</th>
                <th className="py-3 pr-4 hidden md:table-cell">Publisher</th>
                <th className="py-3 pr-4 hidden sm:table-cell">Focus</th>
                <th className="py-3 pr-0 text-right w-24 tabular-nums">IF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filtered.map((j) => <JournalRow key={j.slug} j={j} />)}
            </tbody>
          </table>
          <p className="mt-6 text-xs text-zinc-500">
            Impact factors sourced from agingbio.app (used with permission from Karl Pfleger).
          </p>
        </div>
      )}
    </>
  );
}

function JournalRow({ j }: { j: Journal }) {
  const host = hostOf(j.url);
  return (
    <tr className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
      <td className="py-4 pr-4 align-top">
        <div className="font-medium">
          {j.url ? (
            <a href={j.url} target="_blank" rel="noreferrer" className="hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2">
              {j.name}
            </a>
          ) : (
            j.name
          )}
        </div>
        {host && <div className="text-xs text-zinc-500 mt-0.5">{host}</div>}
      </td>
      <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">{j.publisher || "—"}</td>
      <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell line-clamp-2">
        {j.focus || "—"}
      </td>
      <td className="py-4 pr-0 align-top text-right text-zinc-700 dark:text-zinc-300 tabular-nums">
        {j.impactFactor ? j.impactFactor.toFixed(1) : "—"}
      </td>
    </tr>
  );
}
