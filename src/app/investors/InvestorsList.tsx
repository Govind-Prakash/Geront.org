"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { INVESTORS, type Investor } from "@/data/investors";
import { COMPANIES } from "@/data/companies";

const KIND_LABEL: Record<Investor["kind"], string> = {
  vc: "VC",
  angel: "Angel",
  corporate: "Corporate",
  nonprofit: "Nonprofit",
  family_office: "Family office",
  "government-backed": "Government-backed",
  unknown: "—",
};

const KIND_COLOR: Record<Investor["kind"], string> = {
  vc: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  angel: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  corporate: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  nonprofit: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  family_office: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  "government-backed": "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  unknown: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500",
};

function hostOf(url?: string) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch { return ""; }
}

// Build a quick index: company name → slug (for cross-linking from notable)
const COMPANY_BY_NAME = new Map<string, string>();
for (const c of COMPANIES) {
  COMPANY_BY_NAME.set(c.name.toLowerCase(), c.slug);
  if (c.formerName) COMPANY_BY_NAME.set(c.formerName.toLowerCase(), c.slug);
}

function linkifyNotable(text: string): React.ReactNode[] {
  // Split on commas and "and"; try to match each fragment to a company.
  const parts = text.split(/(,\s*|\s+and\s+)/);
  return parts.map((part, i) => {
    const clean = part.replace(/^\s*,\s*/, "").trim();
    const slug = COMPANY_BY_NAME.get(clean.toLowerCase());
    if (slug) {
      return (
        <Link
          key={i}
          href={`/companies#${slug}`}
          className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          {part}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export function InvestorsList() {
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<Investor["kind"] | "all">("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INVESTORS.filter((i) => {
      if (kindFilter !== "all" && i.kind !== kindFilter) return false;
      if (!q) return true;
      const hay = `${i.name} ${i.focus ?? ""} ${i.notable ?? ""} ${i.geo ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, kindFilter]);

  const kinds = useMemo(() => {
    const counts: Partial<Record<Investor["kind"], number>> = {};
    for (const i of INVESTORS) counts[i.kind] = (counts[i.kind] || 0) + 1;
    return counts;
  }, []);

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, focus, portfolio company, or city"
              aria-label="Search investors"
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
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value as any)}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-3 pr-9 py-2 text-xs"
            aria-label="Filter by kind"
          >
            <option value="all">All kinds ({INVESTORS.length})</option>
            {(Object.keys(KIND_LABEL) as Investor["kind"][]).map((k) =>
              kinds[k] ? (
                <option key={k} value={k}>
                  {KIND_LABEL[k]} ({kinds[k]})
                </option>
              ) : null
            )}
          </select>
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString()} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">
          No investors match <span className="font-mono">&ldquo;{query}&rdquo;</span>.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3 pr-4">Investor</th>
                <th className="py-3 pr-4 hidden md:table-cell">Kind</th>
                <th className="py-3 pr-4 hidden sm:table-cell">Focus</th>
                <th className="py-3 pr-0 text-right tabular-nums w-24">Portfolio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filtered.map((i) => (
                <InvestorRow
                  key={i.slug}
                  investor={i}
                  isExpanded={expanded.has(i.slug)}
                  onToggle={() => toggle(i.slug)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function InvestorRow({
  investor: i,
  isExpanded,
  onToggle,
}: {
  investor: Investor;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const hasEnrichment = Boolean(i.website || i.focus || i.notable || i.geo || i.sourceUrl);
  const host = hostOf(i.website);

  return (
    <>
      <tr
        className={`hover:bg-zinc-50 dark:hover:bg-zinc-900/60 ${hasEnrichment ? "cursor-pointer" : ""}`}
        onClick={hasEnrichment ? onToggle : undefined}
      >
        <td className="py-4 pr-4 align-top">
          <div className="flex items-center gap-2">
            {hasEnrichment && (
              <span
                aria-hidden
                className={`inline-block text-zinc-400 transition-transform ${isExpanded ? "rotate-90" : ""}`}
              >
                ▸
              </span>
            )}
            <div className="min-w-0">
              <div className="font-medium">{i.name}</div>
              {host && (
                <a
                  href={i.website}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs text-zinc-500 mt-0.5 truncate block hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2"
                >
                  {host}
                </a>
              )}
            </div>
          </div>
        </td>
        <td className="py-4 pr-4 align-top hidden md:table-cell">
          <span className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${KIND_COLOR[i.kind]}`}>
            {KIND_LABEL[i.kind]}
          </span>
        </td>
        <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">
          {i.focus ? (
            <span className="line-clamp-2">{i.focus}</span>
          ) : (
            <span className="text-zinc-400">—</span>
          )}
        </td>
        <td className="py-4 pr-0 align-top text-right text-zinc-600 dark:text-zinc-400 tabular-nums">
          {i.companyCount ?? "—"}
        </td>
      </tr>
      {isExpanded && hasEnrichment && (
        <tr className="bg-zinc-50/60 dark:bg-zinc-900/40">
          <td colSpan={4} className="px-6 py-4">
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-sm mb-4">
              {i.geo && <DetailRow label="HQ" value={i.geo} />}
              {i.companyCount !== undefined && (
                <DetailRow
                  label="Known aging investments"
                  value={<span className="tabular-nums">{i.companyCount}</span>}
                />
              )}
              <DetailRow
                label="Kind"
                value={
                  <span className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${KIND_COLOR[i.kind]}`}>
                    {KIND_LABEL[i.kind]}
                  </span>
                }
              />
              {i.asOfYear && (
                <DetailRow label="Data as of" value={<span className="tabular-nums">{i.asOfYear}</span>} />
              )}
            </div>
            {i.focus && (
              <div className="mb-3">
                <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 mb-1">Focus</div>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{i.focus}</p>
              </div>
            )}
            {i.notable && (
              <div className="mb-3">
                <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 mb-1">Notable portfolio</div>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{linkifyNotable(i.notable)}</p>
              </div>
            )}
            {(i.website || i.sourceUrl) && (
              <div className="mt-3 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-xs">
                {i.website && (
                  <a
                    href={i.website}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2 font-medium"
                  >
                    Website
                  </a>
                )}
                <a
                  href={`https://www.linkedin.com/search/results/companies/?keywords=${encodeURIComponent(i.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                >
                  LinkedIn
                </a>
              </div>
            )}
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
