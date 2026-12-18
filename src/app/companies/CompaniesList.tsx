"use client";

import { useMemo, useState } from "react";
import { COMPANIES, type Company } from "@/data/companies";

const STAGE_COLOR: Record<string, string> = {
  Discovery: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  Preclinical: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Clinical: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Platform: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
};

function formatRaised(m?: number) {
  if (m === undefined || !Number.isFinite(m) || m <= 0) return null;
  if (m >= 1000) return `$${(m / 1000).toFixed(m >= 10000 ? 0 : 1)}B`;
  if (m >= 10) return `$${m.toFixed(0)}M`;
  return `$${m.toFixed(1)}M`;
}

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function CompaniesList() {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMPANIES;
    return COMPANIES.filter((c) => {
      const hay = `${c.name} ${c.city} ${c.country} ${c.focus} ${c.stage} ${c.modality ?? ""} ${c.summary ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query]);

  const toggleExpand = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, focus, modality, or city"
              aria-label="Search companies"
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
            {filtered.length.toLocaleString()} / {COMPANIES.length.toLocaleString()}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">
          No companies match <span className="font-mono">&ldquo;{query}&rdquo;</span>.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3 pr-4">Company</th>
                <th className="py-3 pr-4 hidden sm:table-cell">HQ</th>
                <th className="py-3 pr-4 hidden md:table-cell">Founded</th>
                <th className="py-3 pr-4">Focus</th>
                <th className="py-3 pr-0">Stage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filtered.map((c) => (
                <CompanyRow
                  key={c.slug}
                  company={c}
                  isExpanded={expanded.has(c.slug)}
                  onToggle={() => toggleExpand(c.slug)}
                  query={query}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function CompanyRow({
  company: c,
  isExpanded,
  onToggle,
  query,
}: {
  company: Company;
  isExpanded: boolean;
  onToggle: () => void;
  query: string;
}) {
  const raised = formatRaised(c.raisedUsdM);
  const hasEnrichment = Boolean(
    c.modality || c.employees || c.isPublic || raised || c.summary || c.sourceUrl
  );
  const urlIsAgingbio = /agingbio\.app\//.test(c.url);
  const externalHost = !urlIsAgingbio && c.url ? hostOf(c.url) : "";

  return (
    <>
      <tr
        className={`hover:bg-zinc-50 dark:hover:bg-zinc-900/60 ${
          hasEnrichment ? "cursor-pointer" : ""
        }`}
        onClick={hasEnrichment ? onToggle : undefined}
      >
        <td className="py-4 pr-4 align-top">
          <div className="flex items-center gap-2">
            {hasEnrichment && (
              <span
                aria-hidden
                className={`inline-block text-zinc-400 transition-transform ${
                  isExpanded ? "rotate-90" : ""
                }`}
              >
                ▸
              </span>
            )}
            <div className="min-w-0">
              <div className="font-medium flex items-center gap-2">
                <Highlight text={c.name} query={query} />
                {c.isPublic && (
                  <span className="rounded px-1.5 py-0.5 text-[10px] font-medium bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">
                    {c.ticker ? c.ticker : "Public"}
                  </span>
                )}
              </div>
              {externalHost && (
                <div className="text-xs text-zinc-500 mt-0.5 truncate">{externalHost}</div>
              )}
            </div>
          </div>
        </td>
        <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">
          <Highlight text={c.city} query={query} />
        </td>
        <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell tabular-nums">
          {c.founded > 0 ? c.founded : "—"}
        </td>
        <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400">
          <Highlight text={c.focus} query={query} />
        </td>
        <td className="py-4 pr-0 align-top">
          <span
            className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${STAGE_COLOR[c.stage]}`}
          >
            {c.stage}
          </span>
        </td>
      </tr>
      {isExpanded && hasEnrichment && (
        <tr className="bg-zinc-50/60 dark:bg-zinc-900/40">
          <td colSpan={5} className="px-6 py-4">
            {c.summary && (
              <p className="text-sm text-zinc-700 dark:text-zinc-300 mb-4 leading-relaxed">
                {c.summary}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-sm">
              {c.modality && <DetailRow label="Modality" value={c.modality} />}
              {c.employees !== undefined && c.employees > 0 && (
                <DetailRow
                  label="Employees"
                  value={<span className="tabular-nums">{c.employees.toLocaleString()}</span>}
                />
              )}
              {raised && (
                <DetailRow
                  label="Total raised"
                  value={<span className="tabular-nums">{raised}</span>}
                />
              )}
              {c.isPublic && (
                <DetailRow
                  label="Status"
                  value={c.ticker ? `Public · ${c.ticker}` : "Public"}
                />
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-xs">
              <span className="uppercase tracking-[0.15em] text-zinc-500">Open on</span>
              {c.url && !urlIsAgingbio && (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2 font-medium"
                >
                  Website
                </a>
              )}
              {c.sourceUrl && (
                <a
                  href={c.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                >
                  Aging Biotech
                </a>
              )}
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(c.name + " biotech")}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
              >
                Google
              </a>
              <a
                href={`https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(c.name)}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
              >
                LinkedIn
              </a>
              {c.ticker && (
                <a
                  href={`https://finance.yahoo.com/quote/${c.ticker}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                >
                  Yahoo Finance
                </a>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 mb-0.5">{label}</div>
      <div className="text-zinc-800 dark:text-zinc-200">{value}</div>
    </div>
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
