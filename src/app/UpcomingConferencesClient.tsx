"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { Conference } from "@/data/conferences";

function dateRange(start: string, end: string) {
  const sD = new Date(start), eD = new Date(end);
  const sameMonth = sD.getMonth() === eD.getMonth() && sD.getFullYear() === eD.getFullYear();
  if (sameMonth) {
    return `${sD.toLocaleDateString("en", { month: "short", day: "numeric" })}–${eD.getDate()}, ${eD.getFullYear()}`;
  }
  return `${sD.toLocaleDateString("en", { month: "short", day: "numeric" })} – ${eD.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}`;
}

// Client component so Date.now() for "future conferences only" filter runs
// after hydration, not during SSG prerender (Next.js 16 cacheComponents
// strict mode rejects Date.now() during prerender).
export function UpcomingConferencesClient({ all }: { all: Conference[] }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => setNow(Date.now()), []);

  const items = useMemo(() => {
    const sorted = [...all].sort(
      (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    );
    const filtered = now === null
      ? sorted
      : sorted.filter((c) => new Date(c.startDate).getTime() >= now);
    return filtered.slice(0, 5);
  }, [all, now]);

  return (
    <section className="mx-auto max-w-6xl px-6 mt-16">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-medium uppercase tracking-[0.15em] text-zinc-500">
          Upcoming conferences
        </h2>
        <Link
          href="/conferences"
          className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          All conferences →
        </Link>
      </div>
      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {items.map((c) => (
          <li key={c.slug} className="py-3">
            <Link
              href={c.url || "/conferences"}
              target={c.url ? "_blank" : undefined}
              rel={c.url ? "noreferrer" : undefined}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1 hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              <span className="text-xs tabular-nums text-zinc-500 w-36 shrink-0">
                {dateRange(c.startDate, c.endDate)}
              </span>
              <span className="font-medium text-sm flex-1 min-w-0">{c.name}</span>
              <span className="text-xs text-zinc-500">
                {c.city}, {c.country}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
