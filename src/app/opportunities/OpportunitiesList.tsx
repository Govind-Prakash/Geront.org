"use client";

import { useEffect, useMemo, useState } from "react";
import { OPPORTUNITIES, type Opportunity } from "@/data/opportunities";
import { normalizeSearch, tokenize, matchesTokens } from "@/lib/search-text";

type ComputedStatus = "open" | "closed" | "rolling" | "unknown";

function computeStatus(o: Opportunity, now: number | null): ComputedStatus {
  if (o.deadlineKind === "rolling") return "rolling";
  if (o.deadlineKind === "closed") return "closed";
  if (o.deadlineKind === "date" && o.deadlineDate) {
    if (now === null) return "unknown"; // SSR: don't guess until hydration
    return new Date(o.deadlineDate).getTime() >= now ? "open" : "closed";
  }
  return "unknown";
}

function daysUntil(iso: string, now: number) {
  const ms = new Date(iso).getTime() - now;
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

const CATEGORY_COLOR: Record<Opportunity["category"], string> = {
  Grant: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  Fellowship: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Award: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Prize: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  Accelerator: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
  Training: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  Other: "bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500",
};

function hostOf(url?: string) {
  if (!url) return "";
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

export function OpportunitiesList() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Opportunity["category"] | "all">("all");
  const [showClosed, setShowClosed] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  // Defer Date.now() to after hydration (Next.js 16 cacheComponents rules).
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 60 * 60 * 1000);
    return () => clearInterval(i);
  }, []);

  const toggle = (slug: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of OPPORTUNITIES) m.set(o.category, (m.get(o.category) || 0) + 1);
    return m;
  }, []);

  // Count open/closed at the UI (reflects current date, not build date).
  const openClosedCounts = useMemo(() => {
    let open = 0, closed = 0, rolling = 0, unknown = 0;
    for (const o of OPPORTUNITIES) {
      const s = computeStatus(o, now);
      if (s === "open") open++;
      else if (s === "closed") closed++;
      else if (s === "rolling") rolling++;
      else unknown++;
    }
    return { open, closed, rolling, unknown };
  }, [now]);

  const filtered = useMemo(() => {
    const tokens = tokenize(query);
    const list = OPPORTUNITIES.filter((o) => {
      if (cat !== "all" && o.category !== cat) return false;
      const s = computeStatus(o, now);
      if (!showClosed && s === "closed") return false;
      if (!tokens.length) return true;
      const hay = normalizeSearch(
        `${o.name} ${o.organizer ?? ""} ${o.kind ?? ""} ${o.description ?? ""} ${o.deadline ?? ""}`
      );
      return matchesTokens(hay, tokens);
    });
    // Sort: open with nearest deadline first, then rolling, then unknown,
    // then closed (if shown).
    list.sort((a, b) => {
      const sa = computeStatus(a, now);
      const sb = computeStatus(b, now);
      const order = { open: 0, rolling: 1, unknown: 2, closed: 3 } as const;
      if (sa !== sb) return order[sa] - order[sb];
      // Within "open", sort by soonest deadline first
      if (sa === "open" && a.deadlineDate && b.deadlineDate) {
        return new Date(a.deadlineDate).getTime() - new Date(b.deadlineDate).getTime();
      }
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [query, cat, showClosed, now]);

  const categories: Opportunity["category"][] = ["Grant", "Fellowship", "Award", "Prize", "Accelerator", "Training", "Other"];

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, organizer, kind, or description"
              aria-label="Search opportunities"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100">Clear</button>
            )}
          </div>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as any)}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-3 pr-9 py-2 text-xs"
          >
            <option value="all">All categories ({OPPORTUNITIES.length})</option>
            {categories.map((c) => counts.get(c) ? (
              <option key={c} value={c}>{c} ({counts.get(c)})</option>
            ) : null)}
          </select>
          <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
            <input
              type="checkbox"
              checked={showClosed}
              onChange={(e) => setShowClosed(e.target.checked)}
            />
            Show closed{now !== null ? ` (${openClosedCounts.closed})` : ""}
          </label>
          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString()} shown
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">No opportunities match <span className="font-mono">&ldquo;{query}&rdquo;</span>.</div>
      ) : (
        <ul className="mt-6 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {filtered.map((o) => (
            <OpportunityRow key={o.slug} o={o} isExpanded={expanded.has(o.slug)} onToggle={() => toggle(o.slug)} now={now} />
          ))}
        </ul>
      )}
    </>
  );
}

function OpportunityRow({
  o,
  isExpanded,
  onToggle,
  now,
}: {
  o: Opportunity;
  isExpanded: boolean;
  onToggle: () => void;
  now: number | null;
}) {
  const hasEnrichment = Boolean(o.description || o.notes || o.sourceUrl || o.organizer);
  const host = hostOf(o.url);
  const status = computeStatus(o, now);
  const dLeft = status === "open" && o.deadlineDate && now !== null ? daysUntil(o.deadlineDate, now) : null;
  return (
    <li>
      <div
        className={`py-4 ${hasEnrichment ? "cursor-pointer" : ""} ${isExpanded ? "bg-zinc-50/60 dark:bg-zinc-900/40 -mx-4 px-4 rounded-lg" : ""}`}
        onClick={hasEnrichment ? onToggle : undefined}
      >
        <div className="flex items-start gap-3">
          {hasEnrichment && (
            <span aria-hidden className={`inline-block text-zinc-400 transition-transform mt-0.5 ${isExpanded ? "rotate-90" : ""}`}>▸</span>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-medium text-base leading-snug">
                {o.url ? (
                  <a
                    href={o.url}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2"
                  >
                    {o.name}
                  </a>
                ) : (
                  o.name
                )}
              </h3>
              <div className="shrink-0 flex items-center gap-2">
                {status === "open" && dLeft !== null && (
                  <span className={`rounded px-2 py-0.5 text-[11px] font-medium tabular-nums ${dLeft <= 14 ? "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300" : dLeft <= 60 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300" : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"}`}>
                    {dLeft === 0 ? "closes today" : dLeft === 1 ? "closes tomorrow" : `closes in ${dLeft} days`}
                  </span>
                )}
                {status === "rolling" && (
                  <span className="rounded px-2 py-0.5 text-[11px] font-medium bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300">rolling</span>
                )}
                {status === "closed" && (
                  <span className="rounded px-2 py-0.5 text-[11px] font-medium bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-500">closed</span>
                )}
                {status === "unknown" && (
                  <span className="rounded px-2 py-0.5 text-[11px] font-medium bg-zinc-100 text-zinc-500 dark:bg-zinc-900 dark:text-zinc-500">unknown deadline</span>
                )}
                <span className={`rounded px-2 py-0.5 text-[11px] font-medium ${CATEGORY_COLOR[o.category]}`}>
                  {o.category}
                </span>
              </div>
            </div>
            <div className="mt-1 text-xs text-zinc-500 flex flex-wrap items-center gap-x-3 gap-y-1">
              {o.organizer && <span>{o.organizer}</span>}
              {host && (
                <>
                  {o.organizer && <span>·</span>}
                  <span>{host}</span>
                </>
              )}
              {o.deadline && (
                <>
                  {(o.organizer || host) && <span>·</span>}
                  <span className="text-zinc-700 dark:text-zinc-300" title={o.deadline}>Deadline: {o.deadline}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {isExpanded && hasEnrichment && (
          <div className="mt-4 pl-6 space-y-3 text-sm">
            {o.description && <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{o.description}</p>}
            {o.kind && o.kind !== o.category && (
              <p className="text-xs text-zinc-500">
                <span className="uppercase tracking-[0.15em]">Kind:</span> {o.kind}
              </p>
            )}
            {o.notes && <p className="text-xs text-zinc-500 italic">{o.notes}</p>}
            <div className="flex flex-wrap items-center gap-4 text-xs pt-3 border-t border-zinc-200 dark:border-zinc-800">
              {o.url && (
                <a
                  href={o.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2 font-medium"
                >
                  Open opportunity →
                </a>
              )}
              {o.sourceUrl && (
                <a
                  href={o.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
                >
                  Aging Biotech
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
