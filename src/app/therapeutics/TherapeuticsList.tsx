"use client";

import { useMemo, useState } from "react";
import { THERAPEUTICS, type Therapeutic } from "@/data/therapeutics";

const MODALITY_COLOR: Record<string, string> = {
  "small molecule": "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  "peptide": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  "biologic": "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  "gene therapy": "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
};

function modalityClass(m?: string) {
  if (!m) return "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500";
  return MODALITY_COLOR[m.toLowerCase()] || "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
}

function fmtPct(n?: number) {
  if (n === undefined || !Number.isFinite(n)) return null;
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toFixed(0)}%`;
}

export function TherapeuticsList() {
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [itpOnly, setItpOnly] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggle = (slug: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  const kinds = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of THERAPEUTICS) if (t.kind) m.set(t.kind, (m.get(t.kind) || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THERAPEUTICS.filter((t) => {
      if (itpOnly && !t.itpTested) return false;
      if (kindFilter !== "all" && t.kind !== kindFilter) return false;
      if (!q) return true;
      const hay = `${t.name} ${t.modality ?? ""} ${t.kind ?? ""} ${t.hallmark ?? ""} ${t.summary ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [query, kindFilter, itpOnly]);

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, modality, kind, hallmark, or summary"
              aria-label="Search therapeutics"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Clear</button>
            )}
          </div>
          <select
            value={kindFilter}
            onChange={(e) => setKindFilter(e.target.value)}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-3 pr-9 py-2 text-xs"
          >
            <option value="all">All kinds ({THERAPEUTICS.length})</option>
            {kinds.map(([k, c]) => (
              <option key={k} value={k}>{k} ({c})</option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
            <input type="checkbox" checked={itpOnly} onChange={(e) => setItpOnly(e.target.checked)} />
            ITP-tested only
          </label>
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString()} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">
          No therapeutics match <span className="font-mono">&ldquo;{query}&rdquo;</span>.
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-200 dark:border-zinc-800">
                <th className="py-3 pr-4">Therapeutic</th>
                <th className="py-3 pr-4 hidden md:table-cell">Modality</th>
                <th className="py-3 pr-4 hidden sm:table-cell">Kind</th>
                <th className="py-3 pr-0 text-right w-28">ITP ♂ · ♀</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {filtered.map((t) => (
                <TherapeuticRow key={t.slug} t={t} isExpanded={expanded.has(t.slug)} onToggle={() => toggle(t.slug)} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function TherapeuticRow({ t, isExpanded, onToggle }: { t: Therapeutic; isExpanded: boolean; onToggle: () => void }) {
  const hasEnrichment = Boolean(
    t.summary || t.notes || t.hallmark || t.availability || t.itpPrimaryDoi || t.lifespanIoUrl || t.consumerLabUrl
  );
  const mMax = fmtPct(t.itpMedianPctMaleMax);
  const fMax = fmtPct(t.itpMedianPctFemaleMax);
  return (
    <>
      <tr className={`hover:bg-zinc-50 dark:hover:bg-zinc-900/60 ${hasEnrichment ? "cursor-pointer" : ""}`} onClick={hasEnrichment ? onToggle : undefined}>
        <td className="py-4 pr-4 align-top">
          <div className="flex items-start gap-2">
            {hasEnrichment && (
              <span aria-hidden className={`inline-block text-zinc-400 transition-transform mt-0.5 ${isExpanded ? "rotate-90" : ""}`}>▸</span>
            )}
            <div className="min-w-0">
              <div className="font-medium">{t.name}</div>
              {t.hallmark && <div className="text-xs text-zinc-500 mt-0.5">{t.hallmark}</div>}
            </div>
          </div>
        </td>
        <td className="py-4 pr-4 align-top hidden md:table-cell">
          {t.modality && (
            <span className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${modalityClass(t.modality)}`}>{t.modality}</span>
          )}
        </td>
        <td className="py-4 pr-4 align-top text-zinc-600 dark:text-zinc-400 hidden sm:table-cell">{t.kind || "—"}</td>
        <td className="py-4 pr-0 align-top text-right text-zinc-700 dark:text-zinc-300 tabular-nums text-xs">
          {t.itpTested ? (
            <span>
              {mMax ?? "—"} <span className="text-zinc-400">·</span> {fMax ?? "—"}
            </span>
          ) : (
            <span className="text-zinc-400">—</span>
          )}
        </td>
      </tr>
      {isExpanded && hasEnrichment && (
        <tr className="bg-zinc-50/60 dark:bg-zinc-900/40">
          <td colSpan={4} className="px-6 py-4">
            {t.summary && (
              <p className="text-sm text-zinc-700 dark:text-zinc-300 mb-3 leading-relaxed">{t.summary}</p>
            )}
            {t.notes && !t.summary && (
              <p className="text-sm text-zinc-700 dark:text-zinc-300 mb-3 leading-relaxed">{t.notes}</p>
            )}
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 text-sm mb-3">
              {t.availability && <Detail label="Availability" value={t.availability} />}
              {t.rodentLifespan && <Detail label="Rodent lifespan" value={t.rodentLifespan} />}
              {t.itpTested && t.itpYearFirstTested && (
                <Detail label="ITP first tested" value={<span className="tabular-nums">{t.itpYearFirstTested}</span>} />
              )}
              {t.itpSexEffect && <Detail label="Sex effect" value={t.itpSexEffect} />}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs pt-3 border-t border-zinc-200 dark:border-zinc-800">
              {t.lifespanIoUrl && (
                <a href={t.lifespanIoUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2">Lifespan.io</a>
              )}
              {t.consumerLabUrl && (
                <a href={t.consumerLabUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2">ConsumerLab</a>
              )}
              {t.itpPrimaryDoi && (
                <a href={t.itpPrimaryDoi.split("|")[0].trim()} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2">ITP paper</a>
              )}
              {t.sourceUrl && (
                <a href={t.sourceUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2">Aging Biotech</a>
              )}
              <a
                href={`/trials?q=${encodeURIComponent(t.name.split(" ")[0])}`}
                onClick={(e) => e.stopPropagation()}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
              >
                Find trials →
              </a>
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
      <div className="text-zinc-800 dark:text-zinc-200">{value}</div>
    </div>
  );
}
