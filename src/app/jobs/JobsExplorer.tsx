"use client";

import { useEffect, useMemo, useState } from "react";
import { normalizeSearch, tokenize, matchesTokens } from "@/lib/search-text";

type Job = {
  id: string;
  title: string;
  type: string;
  companyName: string;
  companySite: string;
  source: string;
  department: string | null;
  location: string;
  locationType: "remote" | null;
  url: string;
  postedAt: string | null;
  summary: string;
};

type Props = {
  jobs: Job[];
  types: { key: string; label: string }[];
};

const POSTED_WINDOWS: { key: string; label: string; days: number | null }[] = [
  { key: "all", label: "Any time", days: null },
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
];

function computeRelative(iso: string | null): string | null {
  if (!iso) return null;
  const then = Date.parse(iso);
  if (isNaN(then)) return null;
  const days = Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
  if (days < 1) return "today";
  if (days === 1) return "1 day ago";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months === 1) return "1 month ago";
  if (months < 12) return `${months} months ago`;
  const years = Math.floor(days / 365);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}

// Client-only relative time. Next 16 with cacheComponents treats Date.now()
// as unstable during prerender; computing after mount avoids the build error
// and the SSR/CSR hydration mismatch that would otherwise occur.
export function RelativeTime({ iso }: { iso: string | null }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    setLabel(computeRelative(iso));
  }, [iso]);
  return label ? <>{label}</> : null;
}

export function JobsExplorer({ jobs, types }: Props) {
  const [query, setQuery] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<Set<string>>(new Set());
  const [selectedCompanies, setSelectedCompanies] = useState<Set<string>>(
    new Set()
  );
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [postedWindow, setPostedWindow] = useState<string>("all");

  // Facet counts (reflect current other-filter state so counts aren't misleading)
  const typeCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const j of jobs) c[j.type] = (c[j.type] ?? 0) + 1;
    return c;
  }, [jobs]);

  const companyCounts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const j of jobs) c[j.companyName] = (c[j.companyName] ?? 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [jobs]);

  const filtered = useMemo(() => {
    const tokens = tokenize(query);
    const win = POSTED_WINDOWS.find((w) => w.key === postedWindow)?.days;
    const cutoff =
      win != null ? Date.now() - win * 24 * 60 * 60 * 1000 : null;

    return jobs.filter((j) => {
      if (selectedTypes.size > 0 && !selectedTypes.has(j.type)) return false;
      if (selectedCompanies.size > 0 && !selectedCompanies.has(j.companyName))
        return false;
      if (remoteOnly && j.locationType !== "remote") return false;
      if (cutoff != null) {
        const t = j.postedAt ? Date.parse(j.postedAt) : NaN;
        if (isNaN(t) || t < cutoff) return false;
      }
      if (tokens.length > 0) {
        const hay = normalizeSearch(
          `${j.title} ${j.companyName} ${j.department ?? ""} ${j.location} ${j.summary}`
        );
        if (!matchesTokens(hay, tokens)) return false;
      }
      return true;
    });
  }, [jobs, query, selectedTypes, selectedCompanies, remoteOnly, postedWindow]);

  const toggleIn = (
    set: Set<string>,
    setter: (s: Set<string>) => void,
    v: string
  ) => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    setter(next);
  };

  const activeCount =
    selectedTypes.size +
    selectedCompanies.size +
    (remoteOnly ? 1 : 0) +
    (postedWindow !== "all" ? 1 : 0);

  const resetAll = () => {
    setQuery("");
    setSelectedTypes(new Set());
    setSelectedCompanies(new Set());
    setRemoteOnly(false);
    setPostedWindow("all");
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
              placeholder="Search title, company, location, keyword"
              className="w-full rounded-md border border-zinc-300 bg-white px-4 py-2 text-sm placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-zinc-700 dark:bg-zinc-950"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-0.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                Clear
              </button>
            )}
          </div>
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString("en-US")} / {jobs.length.toLocaleString("en-US")}
          </span>
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="text-[13px]">
          <div className="flex items-baseline justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
              Filters
              {activeCount > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-semibold text-white">
                  {activeCount}
                </span>
              )}
            </span>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={resetAll}
                className="text-[11px] text-zinc-500 underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                Reset
              </button>
            )}
          </div>

          <FacetGroup title="Posted">
            <div className="space-y-1">
              {POSTED_WINDOWS.map((w) => (
                <label
                  key={w.key}
                  className="flex items-center gap-2 py-0.5 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="posted"
                    checked={postedWindow === w.key}
                    onChange={() => setPostedWindow(w.key)}
                    className="h-3.5 w-3.5 accent-emerald-600"
                  />
                  <span className="text-zinc-700 dark:text-zinc-300">{w.label}</span>
                </label>
              ))}
            </div>
          </FacetGroup>

          <FacetGroup title="Career stage">
            <ul className="space-y-1 max-h-72 overflow-y-auto pr-1">
              {types
                .filter((t) => (typeCounts[t.key] ?? 0) > 0)
                .map((t) => {
                  const count = typeCounts[t.key] ?? 0;
                  const checked = selectedTypes.has(t.key);
                  return (
                    <li key={t.key}>
                      <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer group">
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleIn(selectedTypes, setSelectedTypes, t.key)
                            }
                            className="h-3.5 w-3.5 rounded border-zinc-400 accent-emerald-600"
                          />
                          <span className="text-zinc-700 dark:text-zinc-300">
                            {t.label}
                          </span>
                        </span>
                        <span className="shrink-0 text-[11px] tabular-nums text-zinc-500">
                          {count}
                        </span>
                      </label>
                    </li>
                  );
                })}
            </ul>
          </FacetGroup>

          <FacetGroup title="Company">
            <ul className="space-y-1 max-h-60 overflow-y-auto pr-1">
              {companyCounts.map(([name, count]) => {
                const checked = selectedCompanies.has(name);
                return (
                  <li key={name}>
                    <label className="flex items-center justify-between gap-2 py-0.5 cursor-pointer group">
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleIn(
                              selectedCompanies,
                              setSelectedCompanies,
                              name
                            )
                          }
                          className="h-3.5 w-3.5 rounded border-zinc-400 accent-emerald-600"
                        />
                        <span className="text-zinc-700 dark:text-zinc-300">{name}</span>
                      </span>
                      <span className="shrink-0 text-[11px] tabular-nums text-zinc-500">
                        {count}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </FacetGroup>

          <FacetGroup title="Location">
            <label className="flex items-center gap-2 py-0.5 cursor-pointer">
              <input
                type="checkbox"
                checked={remoteOnly}
                onChange={() => setRemoteOnly((v) => !v)}
                className="h-3.5 w-3.5 rounded border-zinc-400 accent-emerald-600"
              />
              <span className="text-zinc-700 dark:text-zinc-300">Remote only</span>
            </label>
          </FacetGroup>
        </aside>

        <div className="min-w-0">
          {filtered.length === 0 ? (
            <div className="mt-16 text-center text-sm text-zinc-500">
              No listings match these filters.{" "}
              <button
                type="button"
                onClick={resetAll}
                className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                Reset
              </button>
              .
            </div>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-900 border-y border-zinc-100 dark:border-zinc-900">
              {filtered.map((j) => (
                <JobRow key={j.id} job={j} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

function FacetGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-zinc-200 py-4 dark:border-zinc-800 last:border-b-0">
      <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
        {title}
      </div>
      {children}
    </div>
  );
}

const TYPE_LABEL: Record<string, string> = {
  phd: "PhD",
  postdoc: "Postdoc",
  intern: "Intern",
  "research-associate": "Research Associate",
  scientist: "Scientist",
  "senior-scientist": "Senior / Principal Scientist",
  director: "Director / Leadership",
  engineering: "Engineering",
  technician: "Technician",
  operations: "Operations / Clinical",
  other: "Other",
};

function JobRow({ job }: { job: Job }) {
  return (
    <li>
      <a
        href={job.url}
        target="_blank"
        rel="noreferrer"
        className="block py-3 px-3 -mx-3 rounded hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {job.title}
            </div>
            <div className="mt-0.5 text-xs text-zinc-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-medium text-zinc-600 dark:text-zinc-400">
                {job.companyName}
              </span>
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span className="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0 text-[10px] font-medium uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                {TYPE_LABEL[job.type] ?? job.type}
              </span>
              {job.department && (
                <>
                  <span className="text-zinc-300 dark:text-zinc-700">·</span>
                  <span>{job.department}</span>
                </>
              )}
              <span className="text-zinc-300 dark:text-zinc-700">·</span>
              <span>{job.location}</span>
              {job.locationType === "remote" && (
                <span className="rounded border border-emerald-300/60 bg-emerald-50 px-1.5 text-[10px] font-medium uppercase tracking-wider text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-300">
                  Remote
                </span>
              )}
            </div>
          </div>
          {job.postedAt && (
            <div className="shrink-0 text-xs text-zinc-500 tabular-nums">
              <RelativeTime iso={job.postedAt} />
            </div>
          )}
        </div>
      </a>
    </li>
  );
}
