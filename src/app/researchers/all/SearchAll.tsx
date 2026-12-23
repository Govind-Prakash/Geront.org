"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Researcher } from "@/data/researchers";

type SearchResponse = {
  results: Researcher[];
  total: number;
  truncated: boolean;
};

export function SearchAll() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setData(null);
      setError(null);
      return;
    }
    const timer = setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/researchers/search?q=${encodeURIComponent(q)}`,
          { signal: ctrl.signal }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as SearchResponse;
        setData(json);
      } catch (e: unknown) {
        if (e instanceof Error && e.name !== "AbortError") setError(e.message);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="mt-8">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search 195k researchers by name, country, or affiliation…"
        className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2.5 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
      />

      <div className="mt-3 text-xs text-zinc-500 tabular-nums h-4 flex items-center gap-2">
        {loading && (
          <>
            <Spinner />
            <span>Searching 195k researchers…</span>
          </>
        )}
        {!loading && !error && data && query.trim() && (
          <>
            {data.total.toLocaleString()} match{data.total === 1 ? "" : "es"}
            {data.truncated && " (scan stopped at 300)"}
            {data.total > data.results.length &&
              ` · showing top ${data.results.length}`}
          </>
        )}
        {error && <span className="text-rose-600">Error: {error}</span>}
      </div>

      {data && data.results.length > 0 && (
        <ul className="mt-6 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {data.results.map((r) => (
            <ResultRow key={r.openAlexId ?? r.slug} r={r} />
          ))}
        </ul>
      )}

      {data && data.results.length === 0 && query.trim() && !loading && (
        <div className="mt-16 text-center text-sm text-zinc-500">
          No matches for <span className="font-mono">&ldquo;{query}&rdquo;</span>.
        </div>
      )}

      {!query.trim() && (
        <div className="mt-16 text-center text-sm text-zinc-500 max-w-md mx-auto">
          Type a name, country, or institution to search the full corpus.
          Featured researchers link to their profile; extended-tier entries are
          listed without a detail page.
        </div>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-3 w-3 animate-spin text-zinc-400"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
      />
    </svg>
  );
}

function ResultRow({ r }: { r: Researcher }) {
  const isFeatured = r.tier === "featured";
  return (
    <li>
      <Link
        href={`/researchers/${r.slug}`}
        className="flex items-baseline justify-between gap-4 py-3 px-3 -mx-3 rounded hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
      >
        <div className="min-w-0 flex-1">
          <span className={`text-sm ${isFeatured ? "font-medium" : ""}`}>
            {r.name}
          </span>
          {r.affiliation && (
            <span className="ml-2 text-xs text-zinc-500">{r.affiliation}</span>
          )}
          {!isFeatured && (
            <span className="ml-2 text-[10px] uppercase tracking-[0.15em] text-zinc-400">
              extended
            </span>
          )}
        </div>
        <span className="shrink-0 text-xs text-zinc-500 tabular-nums whitespace-nowrap">
          {r.country}
          {typeof r.citedBy === "number" && r.citedBy > 0
            ? ` · ${r.citedBy.toLocaleString()} cites`
            : ""}
        </span>
      </Link>
    </li>
  );
}
