"use client";

import { useMemo, useState } from "react";

export type Work = {
  openAlexId: string | null;
  title: string;
  year: number | null;
  doi: string | null;
  citedBy: number;
  venue: string | null;
  authors?: {
    first: string[];
    last: string | null;
    total: number;
  };
};

type Props = {
  agingWorks: Work[];
  agingTotal: number;
  topCited: Work[];
  openAlexId?: string | null;
  totalWorks?: number | null;
  researcherName?: string;
};

type TabKey = "aging" | "top";
type SortKey = "cited" | "year";

export function PublicationsTabs({
  agingWorks,
  agingTotal,
  topCited,
  openAlexId,
  totalWorks,
  researcherName,
}: Props) {
  const defaultTab: TabKey = agingWorks.length > 0 ? "aging" : "top";
  const [tab, setTab] = useState<TabKey>(defaultTab);
  const [sort, setSort] = useState<SortKey>("cited");

  const active = tab === "aging" ? agingWorks : topCited;
  const sorted = useMemo(() => {
    const arr = [...active];
    if (sort === "cited") arr.sort((a, b) => (b.citedBy || 0) - (a.citedBy || 0));
    else arr.sort((a, b) => (b.year || 0) - (a.year || 0));
    return arr;
  }, [active, sort]);

  const tabs: { key: TabKey; label: string; count: number; disabled?: boolean }[] = [
    { key: "aging", label: "Aging research", count: agingTotal, disabled: agingWorks.length === 0 },
    { key: "top", label: "Top cited", count: topCited.length, disabled: topCited.length === 0 },
  ];

  const empty = sorted.length === 0;

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-xs">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => !t.disabled && setTab(t.key)}
              disabled={t.disabled}
              className={`px-3 py-1 rounded transition-colors flex items-center gap-1.5 ${
                tab === t.key
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed"
              }`}
            >
              <span>{t.label}</span>
              <span className={`tabular-nums ${tab === t.key ? "" : "text-zinc-400"}`}>
                ({t.count.toLocaleString()})
              </span>
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-2 text-xs text-zinc-500">
          <span className="uppercase tracking-[0.15em]">Sort</span>
          <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5">
            <button
              type="button"
              onClick={() => setSort("cited")}
              className={`px-2.5 py-0.5 rounded transition-colors ${
                sort === "cited"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              Most cited
            </button>
            <button
              type="button"
              onClick={() => setSort("year")}
              className={`px-2.5 py-0.5 rounded transition-colors ${
                sort === "year"
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
            >
              Most recent
            </button>
          </div>
        </div>
      </div>

      {empty ? (
        <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-6 text-sm text-zinc-500">
          {openAlexId
            ? "No publications in this view yet."
            : "No OpenAlex profile matched — use the external links above."}
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {sorted.map((w, i) => {
            const href = w.doi
              ? `https://doi.org/${w.doi}`
              : w.openAlexId
              ? `https://openalex.org/${w.openAlexId}`
              : null;
            return (
              <li key={i} className="py-3">
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="block hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    <span className="font-medium text-sm leading-snug">{w.title}</span>
                  </a>
                ) : (
                  <span className="font-medium text-sm leading-snug">{w.title}</span>
                )}
                {w.authors && (
                  <div className="mt-0.5 text-xs text-zinc-500 leading-relaxed font-light">
                    <AuthorList authors={w.authors} highlight={researcherName} />
                  </div>
                )}
                <div className="mt-0.5 text-xs text-zinc-500">
                  {[w.venue, w.year, w.citedBy ? `${w.citedBy.toLocaleString()} cites` : null]
                    .filter(Boolean)
                    .join(" · ")}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {openAlexId && (
        <div className="mt-4 text-xs text-zinc-500">
          {typeof totalWorks === "number"
            ? `${totalWorks.toLocaleString()} total publications · `
            : ""}
          <a
            href={`https://openalex.org/${openAlexId}`}
            target="_blank"
            rel="noreferrer"
            className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
          >
            view all on OpenAlex →
          </a>
        </div>
      )}
    </section>
  );
}

function normalizeName(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z ]+/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

function matchesResearcher(authorName: string, researcherName?: string) {
  if (!researcherName) return false;
  const a = normalizeName(authorName).split(" ");
  const r = normalizeName(researcherName).split(" ");
  if (a.length < 2 || r.length < 2) return false;
  return a[0] === r[0] && a[a.length - 1] === r[r.length - 1];
}

function AuthorList({
  authors,
  highlight,
}: {
  authors: NonNullable<Work["authors"]>;
  highlight?: string;
}) {
  const parts: React.ReactNode[] = [];
  authors.first.forEach((n, i) => {
    const bold = matchesResearcher(n, highlight);
    parts.push(
      <span key={`f${i}`} className={bold ? "font-medium text-zinc-700 dark:text-zinc-300" : undefined}>
        {n}
      </span>
    );
    if (i < authors.first.length - 1) parts.push(<span key={`c${i}`}>, </span>);
  });
  if (authors.last) {
    parts.push(<span key="sep"> … </span>);
    const bold = matchesResearcher(authors.last, highlight);
    parts.push(
      <span key="last" className={bold ? "font-medium text-zinc-700 dark:text-zinc-300" : undefined}>
        {authors.last}
      </span>
    );
  }
  if (authors.total > authors.first.length + (authors.last ? 1 : 0)) {
    parts.push(
      <span key="total" className="text-zinc-400 ml-1">
        ({authors.total} authors)
      </span>
    );
  }
  return <>{parts}</>;
}
