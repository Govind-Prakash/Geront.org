"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { Combobox, type ComboboxOption } from "@/components/Combobox";
import {
  RESEARCHERS_LIST as RESEARCHERS,
  type ResearcherListItem as Researcher,
} from "@/data/researchers-list";
import { normalizeSearch, tokenize, matchesTokens } from "@/lib/search-text";
import timeScores from "@/data/researcher-time-scores.json";

type SortKey = "5y" | "lifetime" | "2025" | "name" | "citations" | "aging";
type View = "table" | "grouped";

const PAGE_SIZE = 50;
const DEFAULT_SORT: SortKey = "5y";

const SORT_LABEL: Record<SortKey, string> = {
  "5y": "5-Year citations",
  lifetime: "Lifetime score",
  "2025": "2025 citations",
  name: "Name A–Z",
  citations: "Citations",
  aging: "Aging papers",
};

const TIME_SCORES: Record<string, { score5y: number; score2025: number }> =
  timeScores as Record<string, { score5y: number; score2025: number }>;

function lifetimeScore(r: Researcher): number {
  const cites = r.citedBy ?? 0;
  const aging = r.agingPaperCount ?? 0;
  const pubs = r.pubCount ?? r.totalWorks ?? 0;
  if (cites <= 0 || aging <= 0 || pubs <= 0) return 0;
  return Math.round(cites * Math.min(1, aging / pubs));
}

function scoreFor(r: Researcher, key: SortKey): number {
  switch (key) {
    case "5y":
      return TIME_SCORES[r.slug]?.score5y ?? 0;
    case "2025":
      return TIME_SCORES[r.slug]?.score2025 ?? 0;
    case "lifetime":
      return lifetimeScore(r);
    case "citations":
      return r.citedBy ?? 0;
    case "aging":
      return r.agingPaperCount ?? 0;
    case "name":
    default:
      return 0;
  }
}

// Split "Mouse, Human" / "Human, Mouse" style entries into a set of tokens.
function researcherModelTokens(r: Researcher): string[] {
  if (!r.model || r.model === "—") return [];
  return r.model
    .split(/[,/]/)
    .map((m) => m.trim())
    .filter(Boolean);
}

// Canonical model tokens we offer as filter chips.
const MODEL_FACETS = [
  "Human",
  "Mouse",
  "Rat",
  "C. elegans",
  "Drosophila",
  "Yeast",
  "Zebrafish",
] as const;

export function ResearchersSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL state
  const qFromUrl = searchParams.get("q") ?? "";
  const piOnly = searchParams.get("pi") === "1";
  const showDeceased = searchParams.get("status") === "all";
  // Strict aging-focus filter is ON by default. User can opt-in to seeing
  // aging-adjacent researchers (single-topic-only, no journal publications)
  // by setting ?scope=all.
  const includeAdjacent = searchParams.get("scope") === "all";
  const countryParam = searchParams.get("country") || "";
  const nicheParam = (searchParams.get("niches") || searchParams.get("niche") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const modelParam = (searchParams.get("model") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const sort: SortKey =
    (searchParams.get("sort") as SortKey | null) &&
    SORT_LABEL[searchParams.get("sort") as SortKey]
      ? (searchParams.get("sort") as SortKey)
      : DEFAULT_SORT;
  const view = (searchParams.get("view") as View) || "table";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));

  const [query, setQuery] = useState(qFromUrl);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null || v === "") next.delete(k);
        else next.set(k, v);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const toggleListParam = (key: string, value: string) => {
    const curr = (searchParams.get(key) || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const next = curr.includes(value)
      ? curr.filter((v) => v !== value)
      : [...curr, value];
    updateParams({ [key]: next.length ? next.join(",") : null, page: null });
  };

  // Base pool: Featured + alive/deceased filter + PI filter
  const pool = useMemo(() => {
    let base = RESEARCHERS as Researcher[];
    if (!showDeceased) base = base.filter((r) => !r.deceased);
    if (piOnly) base = base.filter((r) => r.isPI);
    if (!includeAdjacent) {
      // Default: show only aging-focused (Stage 1 filter passed). Researchers
      // without the flag set (hand-curated with no openAlexId, or edge cases)
      // are kept conservatively — only explicit false drops.
      base = base.filter((r) => r.isAgingFocused !== false);
    }
    return base;
  }, [piOnly, showDeceased, includeAdjacent]);

  // Facet counts computed off pool so they update as filters are applied
  const countryOptions: ComboboxOption[] = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of pool) {
      const c = r.country || "Unknown";
      counts[c] = (counts[c] ?? 0) + 1;
    }
    return [
      { value: "", label: "All countries", hint: pool.length },
      ...Object.entries(counts)
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
        .map(([name, count]) => ({ value: name, label: name, hint: count })),
    ];
  }, [pool]);

  const nicheCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of pool) for (const n of r.niches ?? []) counts[n] = (counts[n] ?? 0) + 1;
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [pool]);

  const modelCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const r of pool) for (const m of researcherModelTokens(r)) counts[m] = (counts[m] ?? 0) + 1;
    return MODEL_FACETS.map((m) => ({ value: m, count: counts[m] ?? 0 }));
  }, [pool]);

  // Apply facet filters + search
  const filtered = useMemo(() => {
    const tokens = tokenize(query);
    const hasNiche = nicheParam.length > 0;
    const hasModel = modelParam.length > 0;
    const country = countryParam;

    return pool.filter((r) => {
      if (country && r.country !== country) return false;
      if (hasNiche && !(r.niches ?? []).some((n) => nicheParam.includes(n))) return false;
      if (hasModel) {
        const mt = researcherModelTokens(r);
        if (!mt.some((m) => modelParam.includes(m))) return false;
      }
      if (tokens.length) {
        const hay = normalizeSearch(
          `${r.name} ${r.country} ${r.focus} ${r.model} ${r.affiliation ?? ""} ${(r.niches ?? []).join(" ")}`
        );
        if (!matchesTokens(hay, tokens)) return false;
      }
      return true;
    });
  }, [pool, query, countryParam, nicheParam, modelParam]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    if (sort === "name") return list.sort((a, b) => a.name.localeCompare(b.name));
    return list.sort(
      (a, b) => scoreFor(b, sort) - scoreFor(a, sort) || a.name.localeCompare(b.name)
    );
  }, [filtered, sort]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageSlice = sorted.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const activeFilterCount =
    (piOnly ? 1 : 0) +
    (showDeceased ? 1 : 0) +
    (includeAdjacent ? 1 : 0) +
    (countryParam ? 1 : 0) +
    nicheParam.length +
    modelParam.length;

  const resetAll = () => {
    router.replace(pathname, { scroll: false });
    setQuery("");
  };

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                updateParams({ q: e.target.value || null, page: null });
              }}
              placeholder="Search by name, country, focus, affiliation, or model organism"
              aria-label="Search researchers"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  updateParams({ q: null, page: null });
                }}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-0.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                Clear
              </button>
            )}
          </div>

          <SortControl
            sort={sort}
            onChange={(s) =>
              updateParams({ sort: s === DEFAULT_SORT ? null : s, page: null })
            }
          />
          <ViewToggle
            view={view}
            onChange={(v) => updateParams({ view: v === "table" ? null : v, page: null })}
          />
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {sorted.length.toLocaleString("en-US")} / {pool.length.toLocaleString("en-US")}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <FiltersSidebar
          piOnly={piOnly}
          showDeceased={showDeceased}
          includeAdjacent={includeAdjacent}
          country={countryParam}
          countryOptions={countryOptions}
          selectedNiches={nicheParam}
          nicheCounts={nicheCounts}
          selectedModels={modelParam}
          modelCounts={modelCounts}
          activeCount={activeFilterCount}
          onPiToggle={() => updateParams({ pi: piOnly ? null : "1", page: null })}
          onStatusChange={(v) => updateParams({ status: v === "alive" ? null : v, page: null })}
          onScopeChange={(v) => updateParams({ scope: v === "all" ? "all" : null, page: null })}
          onCountryChange={(v) => updateParams({ country: v || null, page: null })}
          onNicheToggle={(v) => toggleListParam("niches", v)}
          onModelToggle={(v) => toggleListParam("model", v)}
          onReset={resetAll}
        />

        <div className="min-w-0">
          {sorted.length === 0 ? (
            <div className="mt-16 text-center text-sm text-zinc-500">
              No researchers match these filters. Try widening the search or{" "}
              <button
                type="button"
                onClick={resetAll}
                className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                reset all
              </button>
              .
            </div>
          ) : view === "grouped" ? (
            <GroupedResults rows={sorted} query={query} />
          ) : (
            <>
              <FlatTable
                rows={pageSlice}
                query={query}
                sort={sort}
                startRank={(currentPage - 1) * PAGE_SIZE + 1}
                rankLabel={activeFilterCount > 0 && sort !== "name" ? "Pos" : "#"}
              />
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                total={sorted.length}
                onPage={(p) => updateParams({ page: p === 1 ? null : String(p) })}
              />
            </>
          )}
        </div>
      </div>
    </>
  );
}

function SortControl({ sort, onChange }: { sort: SortKey; onChange: (s: SortKey) => void }) {
  const options: ComboboxOption[] = (Object.keys(SORT_LABEL) as SortKey[]).map((k) => ({
    value: k,
    label: SORT_LABEL[k],
  }));
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[11px] uppercase tracking-wider text-zinc-500">Sort</span>
      <Combobox
        value={sort}
        options={options}
        onChange={(v) => onChange(v as SortKey)}
        buttonClassName="min-w-[130px]"
      />
    </div>
  );
}

function ViewToggle({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-xs">
      <button
        type="button"
        onClick={() => onChange("table")}
        className={`px-3 py-1 rounded transition-colors ${
          view === "table"
            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        }`}
      >
        Table
      </button>
      <button
        type="button"
        onClick={() => onChange("grouped")}
        className={`px-3 py-1 rounded transition-colors ${
          view === "grouped"
            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
            : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        }`}
      >
        Grouped
      </button>
    </div>
  );
}

type SidebarProps = {
  piOnly: boolean;
  showDeceased: boolean;
  includeAdjacent: boolean;
  country: string;
  countryOptions: ComboboxOption[];
  selectedNiches: string[];
  nicheCounts: [string, number][];
  selectedModels: string[];
  modelCounts: { value: string; count: number }[];
  activeCount: number;
  onPiToggle: () => void;
  onStatusChange: (v: "alive" | "all") => void;
  onScopeChange: (v: "focused" | "all") => void;
  onCountryChange: (v: string) => void;
  onNicheToggle: (v: string) => void;
  onModelToggle: (v: string) => void;
  onReset: () => void;
};

function FiltersSidebar(props: SidebarProps) {
  return (
    <aside className="text-[13px]">
      <div className="flex items-baseline justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
          Filters
          {props.activeCount > 0 && (
            <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-semibold text-white">
              {props.activeCount}
            </span>
          )}
        </span>
        {props.activeCount > 0 && (
          <button
            type="button"
            onClick={props.onReset}
            className="text-[11px] text-zinc-500 underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            Reset
          </button>
        )}
      </div>

      <FacetGroup title="Scope">
        <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => props.onScopeChange("focused")}
            className={`px-2.5 py-1 rounded transition-colors ${
              !props.includeAdjacent
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
            title="Only researchers with strong aging-field signal: publishes in our 12 aging journals, or tagged in ≥2 of our 5 aging topics"
          >
            Aging-focused
          </button>
          <button
            type="button"
            onClick={() => props.onScopeChange("all")}
            className={`px-2.5 py-1 rounded transition-colors ${
              props.includeAdjacent
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
            title="Include aging-adjacent researchers (single aging-topic footprint only — mostly cancer-autophagy, cancer-senescence, neuro-autophagy researchers)"
          >
            Include adjacent
          </button>
        </div>
      </FacetGroup>

      <FacetGroup title="Role">
        <label className="flex items-center gap-2 py-1 cursor-pointer">
          <input
            type="checkbox"
            checked={props.piOnly}
            onChange={props.onPiToggle}
            className="h-3.5 w-3.5 rounded border-zinc-400 accent-emerald-600"
          />
          <span className="text-zinc-700 dark:text-zinc-300">PIs only</span>
        </label>
      </FacetGroup>

      <FacetGroup title="Status">
        <div className="inline-flex items-center rounded-md border border-zinc-200 dark:border-zinc-800 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => props.onStatusChange("alive")}
            className={`px-2.5 py-1 rounded transition-colors ${
              !props.showDeceased
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            Alive
          </button>
          <button
            type="button"
            onClick={() => props.onStatusChange("all")}
            className={`px-2.5 py-1 rounded transition-colors ${
              props.showDeceased
                ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                : "text-zinc-600 dark:text-zinc-400"
            }`}
          >
            All
          </button>
        </div>
      </FacetGroup>

      <FacetGroup title="Country">
        <Combobox
          value={props.country}
          options={props.countryOptions}
          onChange={props.onCountryChange}
          placeholder="All countries"
          searchPlaceholder="Filter countries"
          buttonClassName="w-full"
          className="w-full"
        />
      </FacetGroup>

      <FacetGroup title="Research area">
        <ul className="max-h-60 space-y-1 overflow-y-auto pr-1">
          {props.nicheCounts.map(([n, count]) => {
            const checked = props.selectedNiches.includes(n);
            return (
              <li key={n}>
                <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer group">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => props.onNicheToggle(n)}
                      className="h-3.5 w-3.5 rounded border-zinc-400 accent-emerald-600"
                    />
                    <span className="text-zinc-700 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-100">
                      {n}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums text-zinc-500">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </FacetGroup>

      <FacetGroup title="Model organism">
        <ul className="space-y-1">
          {props.modelCounts.map(({ value, count }) => {
            const checked = props.selectedModels.includes(value);
            return (
              <li key={value}>
                <label
                  className={`flex items-center justify-between gap-2 py-0.5 cursor-pointer group ${count === 0 ? "opacity-40" : ""}`}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => props.onModelToggle(value)}
                      disabled={count === 0}
                      className="h-3.5 w-3.5 rounded border-zinc-400 accent-emerald-600"
                    />
                    <span className="text-zinc-700 dark:text-zinc-300">{value}</span>
                  </span>
                  <span className="shrink-0 text-[11px] tabular-nums text-zinc-500">{count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </FacetGroup>
    </aside>
  );
}

function FacetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-zinc-200 py-4 dark:border-zinc-800 last:border-b-0">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
        {title}
      </div>
      {children}
    </div>
  );
}

function FlatTable({
  rows,
  query,
  sort,
  startRank,
  rankLabel,
}: {
  rows: Researcher[];
  query: string;
  sort: SortKey;
  startRank: number;
  rankLabel: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[14px]">
        <thead className="border-b border-zinc-200 text-[11px] uppercase tracking-[0.1em] text-zinc-500 dark:border-zinc-800">
          <tr>
            <th className="py-3 pr-3 font-medium text-right w-12">{rankLabel}</th>
            <th className="py-3 pr-3 font-medium text-left">Researcher</th>
            <th className="py-3 pr-3 font-medium text-left hidden md:table-cell">Country</th>
            <th className="py-3 pr-3 font-medium text-right hidden md:table-cell">Aging papers</th>
            <th className="py-3 pr-3 font-medium text-right hidden lg:table-cell">Citations</th>
            <th className="py-3 pr-3 font-medium text-left hidden lg:table-cell">Focus</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
          {rows.map((r, i) => (
            <tr key={r.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
              <td className="py-2.5 pr-3 text-right text-zinc-400 tabular-nums">
                {sort === "name" ? "" : startRank + i}
              </td>
              <td className="py-2.5 pr-3">
                <Link
                  href={`/researchers/${r.slug}`}
                  className="font-medium text-zinc-900 hover:text-emerald-600 dark:text-zinc-100 dark:hover:text-emerald-400"
                >
                  <Highlight text={r.name} query={query} />
                </Link>
                {r.affiliation && (
                  <div className="text-[12px] text-zinc-500 truncate max-w-[340px]">
                    <Highlight text={r.affiliation} query={query} />
                  </div>
                )}
                <div className="md:hidden mt-0.5 text-[12px] text-zinc-500">
                  {r.country}
                  {typeof r.agingPaperCount === "number" && ` · ${r.agingPaperCount} papers`}
                </div>
              </td>
              <td className="py-2.5 pr-3 text-zinc-600 dark:text-zinc-400 hidden md:table-cell">
                <Highlight text={r.country} query={query} />
              </td>
              <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-500 hidden md:table-cell">
                {r.agingPaperCount ?? "—"}
              </td>
              <td className="py-2.5 pr-3 text-right tabular-nums text-zinc-500 hidden lg:table-cell">
                {r.citedBy?.toLocaleString("en-US") ?? "—"}
              </td>
              <td className="py-2.5 pr-3 text-[13px] text-zinc-600 dark:text-zinc-400 hidden lg:table-cell">
                <Highlight text={r.focus} query={query} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GroupedResults({ rows, query }: { rows: Researcher[]; query: string }) {
  const byCountry = useMemo(() => {
    return rows.reduce<Record<string, Researcher[]>>((acc, r) => {
      (acc[r.country] ??= []).push(r);
      return acc;
    }, {});
  }, [rows]);
  const countries = useMemo(
    () => Object.keys(byCountry).sort((a, b) => byCountry[b].length - byCountry[a].length || a.localeCompare(b)),
    [byCountry]
  );

  return (
    <div className="space-y-10">
      {countries.map((c) => (
        <section key={c}>
          <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3 flex items-baseline justify-between">
            <span>
              <Highlight text={c} query={query} />
            </span>
            <span className="text-zinc-400">{byCountry[c].length}</span>
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                {byCountry[c].map((r) => (
                  <tr key={r.slug} className="hover:bg-zinc-50 dark:hover:bg-zinc-900/60">
                    <td className="py-3 pr-4 align-top font-medium w-1/3">
                      <Link
                        href={`/researchers/${r.slug}`}
                        className="hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2"
                      >
                        <Highlight text={r.name} query={query} />
                      </Link>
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
  );
}

function Pagination({
  page,
  totalPages,
  total,
  onPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPage: (p: number) => void;
}) {
  if (totalPages <= 1) return null;
  const windowSize = 2;
  const pages: (number | "…")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= page - windowSize && i <= page + windowSize)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "…") {
      pages.push("…");
    }
  }

  return (
    <nav className="mt-8 flex items-center justify-between gap-3 text-sm" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className="rounded-md border border-zinc-300 px-3 py-1.5 text-zinc-700 enabled:hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:enabled:hover:bg-zinc-900"
      >
        ← Prev
      </button>
      <div className="flex items-center gap-1">
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className="px-1.5 text-zinc-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPage(p)}
              className={`min-w-[2rem] rounded px-2 py-1 tabular-nums ${
                p === page
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
              }`}
            >
              {p}
            </button>
          )
        )}
      </div>
      <button
        type="button"
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className="rounded-md border border-zinc-300 px-3 py-1.5 text-zinc-700 enabled:hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:text-zinc-300 dark:enabled:hover:bg-zinc-900"
      >
        Next →
      </button>
      <span className="hidden sm:inline text-xs tabular-nums text-zinc-500">
        {total.toLocaleString("en-US")} researchers
      </span>
    </nav>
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
