"use client";

import { useMemo, useState } from "react";
import { DIAGNOSTICS, type Diagnostic } from "@/data/diagnostics";

function hostOf(url?: string) {
  if (!url) return "";
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

export function DiagnosticsList() {
  const [query, setQuery] = useState("");
  const [testTypeFilter, setTestTypeFilter] = useState<string>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (slug: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  const testTypes = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of DIAGNOSTICS) if (d.testType) m.set(d.testType, (m.get(d.testType) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DIAGNOSTICS.filter((d) => {
      if (testTypeFilter !== "all" && d.testType !== testTypeFilter) return false;
      if (!q) return true;
      const hay = `${d.name} ${d.kind ?? ""} ${d.testType ?? ""} ${d.provider ?? ""} ${d.sample ?? ""} ${d.details ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, testTypeFilter]);

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, kind, provider, sample type"
              aria-label="Search diagnostics"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Clear</button>
            )}
          </div>
          <select
            value={testTypeFilter}
            onChange={(e) => setTestTypeFilter(e.target.value)}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-3 pr-9 py-2 text-xs"
          >
            <option value="all">All types ({DIAGNOSTICS.length})</option>
            {testTypes.map(([k, c]) => (
              <option key={k} value={k}>{k} ({c})</option>
            ))}
          </select>
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString()} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">No diagnostics match <span className="font-mono">&ldquo;{query}&rdquo;</span>.</div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3 pr-4">Test</th>
                <th className="py-3 pr-4 hidden md:table-cell">Type</th>
                <th className="py-3 pr-4 hidden sm:table-cell">Provider</th>
                <th className="py-3 pr-0 text-right w-24">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filtered.map((d) => (
                <DiagnosticRow key={d.slug} d={d} isExpanded={expanded.has(d.slug)} onToggle={() => toggle(d.slug)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function DiagnosticRow({ d, isExpanded, onToggle }: { d: Diagnostic; isExpanded: boolean; onToggle: () => void }) {
  const hasEnrichment = Boolean(d.details || d.sample || d.howToGet || d.locations || d.notes || d.url || d.sourceUrl);
  const host = hostOf(d.url);
  return (
    <>
      <tr className={`hover:bg-zinc-50 dark:hover:bg-zinc-900/60 ${hasEnrichment ? "cursor-pointer" : ""}`} onClick={hasEnrichment ? onToggle : undefined}>
        <td className="py-4 pr-4 align-top">
          <div className="flex items-start gap-2">
            {hasEnrichment && (<span aria-hidden className={`inline-block text-zinc-400 transition-transform mt-0.5 ${isExpanded ? "rotate-90" : ""}`}>▸</span>)}
            <div className="min-w-0">
              <div className="font-medium">{d.name}</div>
              {d.kind && <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">{d.kind}</div>}
              {host && (
                <a href={d.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-xs text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2">{host}</a>
              )}
            </div>
          </div>
        </td>
        <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden md:table-cell">{d.testType || "—"}</td>
        <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">{d.provider || "—"}</td>
        <td className="py-4 pr-0 align-top text-right text-zinc-600 dark:text-zinc-400 tabular-nums">{d.price || "—"}</td>
      </tr>
      {isExpanded && hasEnrichment && (
        <tr className="bg-zinc-50/60 dark:bg-zinc-900/40">
          <td colSpan={4} className="px-6 py-4">
            {d.details && <p className="text-sm text-zinc-700 dark:text-zinc-300 mb-3 leading-relaxed">{d.details}</p>}
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-sm mb-3">
              {d.sample && <Detail label="Sample" value={d.sample} />}
              {d.howToGet && <Detail label="How to get" value={d.howToGet} />}
              {d.locations && <Detail label="Locations" value={d.locations} />}
            </div>
            {d.notes && <p className="text-xs text-zinc-500 italic mb-3">{d.notes}</p>}
            <div className="flex flex-wrap items-center gap-4 text-xs pt-3 border-t border-zinc-200 dark:border-zinc-800">
              {d.url && (<a href={d.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2 font-medium">Website</a>)}
              {d.sourceUrl && (<a href={d.sourceUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2">Aging Biotech</a>)}
              <a href={`/clocks?q=${encodeURIComponent(d.name.split(" ")[0])}`} onClick={(e) => e.stopPropagation()} className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2">Related clocks →</a>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 mb-0.5">{label}</div>
      <div className="text-zinc-800 dark:text-zinc-200 line-clamp-3">{value}</div>
    </div>
  );
}
