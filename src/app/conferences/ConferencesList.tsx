"use client";

import { useEffect, useMemo, useState } from "react";
import { UPCOMING_CONFERENCES, type Conference } from "@/data/conferences";
import { normalizeSearch, tokenize, matchesTokens } from "@/lib/search-text";

// All day-based calculations take `now` as a param so the component can
// defer Date.now() to after hydration. Next.js 16 strict mode (cacheComponents)
// rejects Date.now() calls during prerender because they'd freeze to build time.
function daysUntil(iso: string, now: number) {
  const ms = new Date(iso).getTime() - now;
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
}

function fmtDateShort(iso: string) {
  return new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric" });
}

function dateRange(start: string, end: string) {
  const sD = new Date(start), eD = new Date(end);
  const sameMonth = sD.getMonth() === eD.getMonth() && sD.getFullYear() === eD.getFullYear();
  if (sameMonth) {
    return `${sD.toLocaleDateString("en", { month: "short", day: "numeric" })}–${eD.getDate()}, ${eD.getFullYear()}`;
  }
  return `${fmtDateShort(start)} – ${fmtDateShort(end)}, ${eD.getFullYear()}`;
}

function timeGroup(iso: string, now: number): string {
  const d = daysUntil(iso, now);
  if (d < 0) return "past";
  if (d <= 30) return "This month";
  if (d <= 90) return "Next 3 months";
  const year = new Date(iso).getFullYear();
  return String(year);
}

function hostOf(url?: string) {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch { return ""; }
}

function buildIcs(c: Conference) {
  const fmt = (iso: string) => iso.replace(/-/g, "") + "T090000Z";
  const end = (iso: string) => iso.replace(/-/g, "") + "T170000Z";
  // DTSTAMP is "when the ICS was created". Using the event start-date keeps
  // this deterministic for SSG rendering (vs Date.now() which breaks Next 16
  // cacheComponents strict mode).
  const now = fmt(c.startDate);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//geront.org//Conferences//EN",
    "BEGIN:VEVENT",
    `UID:${c.slug}@geront.org`,
    `DTSTAMP:${now}`,
    `DTSTART:${fmt(c.startDate)}`,
    `DTEND:${end(c.endDate)}`,
    `SUMMARY:${c.name.replace(/[,;]/g, "\\$&")}`,
    `LOCATION:${`${c.city}, ${c.country}`.replace(/[,;]/g, "\\$&")}`,
    c.scope ? `DESCRIPTION:${c.scope.replace(/[,;]/g, "\\$&")}` : "",
    c.url ? `URL:${c.url}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"));
}

const FORMAT_COLOR: Record<string, string> = {
  "in-person": "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  "virtual": "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  "hybrid": "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
};

export function ConferencesList() {
  const [query, setQuery] = useState("");
  const [showPast, setShowPast] = useState(false);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  // Start with null so SSG render doesn't bake in a Date.now() value; set on
  // mount and refresh every minute so "N days" chips stay fresh.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const i = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(i);
  }, []);

  const toggle = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const tokens = tokenize(query);
    return UPCOMING_CONFERENCES
      .filter((c) => showPast || now === null || daysUntil(c.startDate, now) >= 0)
      .filter((c) => {
        if (!tokens.length) return true;
        const hay = normalizeSearch(
          `${c.name} ${c.city} ${c.country} ${c.scope ?? ""} ${(c.topics ?? []).join(" ")}`
        );
        return matchesTokens(hay, tokens);
      })
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [query, showPast, now]);

  const grouped = useMemo(() => {
    const map = new Map<string, Conference[]>();
    for (const c of filtered) {
      const g = now === null ? String(new Date(c.startDate).getFullYear()) : timeGroup(c.startDate, now);
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(c);
    }
    const order = ["This month", "Next 3 months", ...[...new Set([...map.keys()])].filter((k) => /^\d{4}$/.test(k)).sort(), "past"];
    return order.filter((k) => map.has(k)).map((k) => [k, map.get(k)!] as const);
  }, [filtered, now]);

  const upcomingCount = useMemo(
    () => now === null ? UPCOMING_CONFERENCES.length : UPCOMING_CONFERENCES.filter((c) => daysUntil(c.startDate, now) >= 0).length,
    [now]
  );
  const pastCount = UPCOMING_CONFERENCES.length - upcomingCount;

  return (
    <>
      <div className="sticky top-14 md:top-16 z-10 mt-8 -mx-6 px-6 py-3 bg-white/85 dark:bg-black/85 backdrop-blur border-b border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, location, topic, or scope"
              aria-label="Search conferences"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-4 py-2 text-sm placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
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
              onClick={() => setShowPast(false)}
              className={`px-3 py-1 rounded transition-colors ${
                !showPast
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
              title={`${upcomingCount} upcoming`}
            >
              Upcoming
            </button>
            <button
              type="button"
              onClick={() => setShowPast(true)}
              className={`px-3 py-1 rounded transition-colors ${
                showPast
                  ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                  : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
              }`}
              title={`${pastCount} past`}
              disabled={pastCount === 0}
            >
              All
            </button>
          </div>

          <span className="text-xs text-zinc-500 whitespace-nowrap tabular-nums">
            {filtered.length.toLocaleString()} shown
          </span>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="mt-16 text-center text-sm text-zinc-500">
          No conferences match <span className="font-mono">&ldquo;{query}&rdquo;</span>.
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {grouped.map(([group, items]) => (
            <section key={group}>
              <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3 flex items-baseline justify-between">
                <span>{group === "past" ? "Past conferences" : group}</span>
                <span className="text-zinc-400">{items.length}</span>
              </h2>
              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
                {items.map((c) => (
                  <ConferenceRow
                    key={c.slug}
                    conference={c}
                    isExpanded={expanded.has(c.slug)}
                    onToggle={() => toggle(c.slug)}
                    now={now}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function ConferenceRow({
  conference: c,
  isExpanded,
  onToggle,
  now,
}: {
  conference: Conference;
  isExpanded: boolean;
  onToggle: () => void;
  now: number | null;
}) {
  const d = now === null ? null : daysUntil(c.startDate, now);
  const isUpcoming = d === null ? true : d >= 0;
  const isSoon = d !== null && d >= 0 && d <= 30;
  const cfpDays = c.cfpDeadline && now !== null ? daysUntil(c.cfpDeadline, now) : null;
  const cfpOpen = cfpDays !== null && cfpDays >= 0;
  const cfpUrgent = cfpOpen && cfpDays! <= 14;
  const hasEnrichment = Boolean(c.url || c.scope || c.regularity || c.cfpDeadline || c.topics?.length);
  const linkUrl = c.url || `https://www.google.com/search?q=${encodeURIComponent(c.name + " conference")}`;

  return (
    <li>
      <div
        className={`py-4 ${hasEnrichment ? "cursor-pointer" : ""} ${isExpanded ? "bg-zinc-50/60 dark:bg-zinc-900/40 -mx-4 px-4 rounded-lg" : ""}`}
        onClick={hasEnrichment ? onToggle : undefined}
      >
        <div className="flex items-start gap-3">
          {hasEnrichment && (
            <span
              aria-hidden
              className={`inline-block text-zinc-400 transition-transform mt-0.5 ${isExpanded ? "rotate-90" : ""}`}
            >
              ▸
            </span>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="font-medium text-base leading-snug">
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-amber-600 dark:hover:text-amber-400 hover:underline underline-offset-2"
                  title={c.url ? `Open ${hostOf(c.url)}` : "Search on Google"}
                >
                  {c.name}
                </a>
              </h3>
              <div className="flex items-center gap-2 text-xs shrink-0">
                {c.format && (
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${FORMAT_COLOR[c.format]}`}>
                    {c.format}
                  </span>
                )}
                {d !== null && isUpcoming && (
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                      isSoon
                        ? "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                        : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {d === 0 ? "today" : d === 1 ? "tomorrow" : `in ${d} days`}
                  </span>
                )}
              </div>
            </div>
            <div className="mt-1 text-xs text-zinc-500 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{c.city}, {c.country}</span>
              <span>·</span>
              <span>{dateRange(c.startDate, c.endDate)}</span>
              {c.regularity && (
                <>
                  <span>·</span>
                  <span className="text-zinc-400">{c.regularity}</span>
                </>
              )}
              {cfpOpen && (
                <>
                  <span>·</span>
                  <span
                    className={
                      cfpUrgent
                        ? "font-medium text-rose-600 dark:text-rose-400"
                        : "text-zinc-600 dark:text-zinc-400"
                    }
                  >
                    CFP {cfpDays === 0 ? "closes today" : cfpDays === 1 ? "closes tomorrow" : `closes in ${cfpDays} days`}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {isExpanded && hasEnrichment && (
          <div className="mt-4 pl-6 space-y-3 text-sm">
            {c.scope && (
              <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{c.scope}</p>
            )}
            {c.topics && c.topics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {c.topics.map((t) => (
                  <span key={t} className="rounded bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px] text-zinc-700 dark:text-zinc-300">
                    {t}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-4 text-xs pt-2 border-t border-zinc-200 dark:border-zinc-800">
              {c.url && (
                <a
                  href={c.url}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2 font-medium"
                >
                  Website ({hostOf(c.url)})
                </a>
              )}
              <a
                href={buildIcs(c)}
                download={`${c.slug}.ics`}
                onClick={(e) => e.stopPropagation()}
                className="hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2"
              >
                Add to calendar (.ics)
              </a>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${c.city}, ${c.country}`)}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2"
              >
                View on map
              </a>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
