"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { RESEARCHERS, type Researcher } from "@/data/researchers";

export function ResearchersSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const nicheFilter = searchParams.get("niche");
  const countryFilter = searchParams.get("country");
  const modelFilter = searchParams.get("model");
  const qFromUrl = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(qFromUrl);
  const [showAll, setShowAll] = useState(true); // default: all researchers
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const clearParam = (key: string) => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const pool = useMemo(() => {
    let base = showAll ? RESEARCHERS : RESEARCHERS.filter((r) => r.isPI);
    if (nicheFilter) base = base.filter((r) => r.niches?.includes(nicheFilter));
    if (countryFilter) base = base.filter((r) => r.country === countryFilter);
    if (modelFilter) base = base.filter((r) => (r.model ?? "").toLowerCase().includes(modelFilter.toLowerCase()));
    return base;
  }, [showAll, nicheFilter, countryFilter, modelFilter]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return pool;
    // Token-match: every whitespace-separated query token must appear in
    // the haystack. "uri alon" matches "Uri Saggie Alon"; "sinclair david"
    // matches "David A. Sinclair". Order-independent.
    const tokens = q.split(/\s+/).filter(Boolean);
    return pool.filter((r) => {
      const hay = `${r.name} ${r.country} ${r.focus} ${r.model} ${r.affiliation ?? ""} ${(r.niches ?? []).join(" ")}`.toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
  }, [query, pool]);

  const totalPIs = useMemo(() => RESEARCHERS.filter((r) => r.isPI).length, []);

  const byCountry = useMemo(() => {
    return filtered.reduce<Record<string, typeof RESEARCHERS>>((acc, r) => {
      (acc[r.country] ??= []).push(r);
      return acc;
    }, {});
  }, [filtered]);

  const countries = useMemo(() => Object.keys(byCountry).sort(), [byCountry]);

  const toggleExpand = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const activeFilters: { key: string; label: string; value: string }[] = [];
  if (nicheFilter) activeFilters.push({ key: "niche", label: "Niche", value: nicheFilter });
  if (countryFilter) activeFilters.push({ key: "country", label: "Country", value: countryFilter });
  if (modelFilter) activeFilters.push({ key: "model", label: "Model", value: modelFilter });

  return (
    <>
      {activeFilters.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-zinc-500 uppercase tracking-[0.15em]">Filtering by</span>
          {activeFilters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => clearParam(f.key)}
              className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            >
              <span className="text-zinc-500">{f.label}:</span>
              <span className="font-medium">{f.value}</span>
              <span className="text-zinc-400" aria-hidden>×</span>
            </button>
          ))}
        </div>
      )}
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, country, focus, affiliation, or model organism"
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

          <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setShowAll(false)}
              className={`px-3 py-1 rounded transition-colors ${
                !showAll
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
              title={`${totalPIs.toLocaleString()} PIs`}
            >
              PIs
            </button>
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className={`px-3 py-1 rounded transition-colors ${
                showAll
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
              title={`${RESEARCHERS.length.toLocaleString()} total researchers`}
            >
              All
            </button>
          </div>

          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString()} / {pool.length.toLocaleString()}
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
                      <ResearcherRow
                        key={r.slug}
                        researcher={r}
                        query={query}
                        isExpanded={expanded.has(r.slug)}
                        onToggle={() => toggleExpand(r.slug)}
                      />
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

function ResearcherRow({
  researcher: r,
  query,
  isExpanded,
  onToggle,
}: {
  researcher: Researcher;
  query: string;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const hasEnrichment = Boolean(
    r.orcid || r.openAlexId || r.affiliation || r.pubCount !== undefined || r.website || r.twitter
  );

  return (
    <>
      <tr
        className={`hover:bg-zinc-50 dark:hover:bg-zinc-900/60 ${
          hasEnrichment ? "cursor-pointer" : ""
        }`}
        onClick={hasEnrichment ? onToggle : undefined}
      >
        <td className="py-3 pr-4 align-top font-medium w-1/3">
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
            <Link
              href={`/researchers/${r.slug}`}
              onClick={(e) => e.stopPropagation()}
              className="hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2"
              title={`${r.name} profile`}
            >
              <Highlight text={r.name} query={query} />
            </Link>
          </div>
        </td>
        <td className="py-3 pr-4 align-top text-zinc-600 dark:text-zinc-400 w-1/2">
          <Highlight text={r.focus} query={query} />
        </td>
        <td className="py-3 pr-0 align-top text-zinc-500 text-xs hidden sm:table-cell whitespace-nowrap">
          <Highlight text={r.model} query={query} />
        </td>
      </tr>
      {isExpanded && hasEnrichment && (
        <tr className="bg-zinc-50/60 dark:bg-zinc-900/40">
          <td colSpan={3} className="px-6 py-4">
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 text-sm">
              {r.affiliation && (
                <DetailRow label="Affiliation" value={r.affiliation} />
              )}
              {typeof r.pubCount === "number" && (
                <DetailRow
                  label="Publications"
                  value={
                    <>
                      <span className="tabular-nums">{r.pubCount.toLocaleString()}</span>
                      {typeof r.citedBy === "number" && r.citedBy > 0 && (
                        <>
                          {" · "}
                          <span className="tabular-nums">
                            {r.citedBy.toLocaleString()}
                          </span>{" "}
                          citations
                        </>
                      )}
                    </>
                  }
                />
              )}
              {r.orcid && (
                <DetailRow
                  label="ORCID"
                  value={
                    <a
                      href={`https://orcid.org/${r.orcid}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="font-mono text-xs underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
                    >
                      {r.orcid}
                    </a>
                  }
                />
              )}
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center gap-4 text-xs">
              <span className="uppercase tracking-[0.15em] text-zinc-500">Open on</span>
              {r.website && (
                <a
                  href={r.website}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2 font-medium"
                >
                  Lab website
                </a>
              )}
              <a
                href={`https://scholar.google.com/scholar?q=${encodeURIComponent(r.name)}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
              >
                Google Scholar
              </a>
              {r.twitter && (
                <a
                  href={`https://x.com/${r.twitter}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                >
                  X / Twitter
                </a>
              )}
              {r.openAlexId && (
                <a
                  href={`https://openalex.org/${r.openAlexId}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                >
                  OpenAlex
                </a>
              )}
              <a
                href={`https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(r.name)}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
              >
                PubMed
              </a>
              {r.orcid && (
                <a
                  href={`https://orcid.org/${r.orcid}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                >
                  ORCID
                </a>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 mb-0.5">
        {label}
      </div>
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
