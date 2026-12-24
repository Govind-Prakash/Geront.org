"use client";

import Link from "next/link";
import { useState } from "react";

export type CoResearcher = {
  slug: string;
  name: string;
  focus: string;
};

type Props = {
  items: CoResearcher[];
  totalCount: number;
  collapsedLimit?: number;
  // When the institute has a dedicated curated page, we offer a link to it
  // instead of an inline expand (the institute page has richer context).
  instituteHref?: string;
  instituteName?: string;
  emptyNote: string;
};

const DEFAULT_LIMIT = 10;

export function CoResearchersList({
  items,
  totalCount,
  collapsedLimit = DEFAULT_LIMIT,
  instituteHref,
  instituteName,
  emptyNote,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const limit = expanded ? items.length : collapsedLimit;
  const visible = items.slice(0, limit);
  const hasMore = totalCount > collapsedLimit;

  return (
    <section>
      <div className="mb-3">
        <h2 className="text-sm font-medium tracking-tight flex items-baseline gap-2">
          Co-researchers (same institute)
          <span className="text-xs text-zinc-500 tabular-nums">
            {totalCount.toLocaleString("en-US")}
          </span>
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-6 text-sm text-zinc-500">
          {emptyNote}
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {visible.map((r) => (
            <li
              key={r.slug}
              className="py-2.5 flex items-start gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 -mx-3 px-3 rounded transition-colors"
            >
              <Link
                href={`/researchers/${r.slug}`}
                className="flex items-start gap-3 flex-1 min-w-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm">{r.name}</div>
                  <div className="text-xs text-zinc-500 mt-0.5">{r.focus}</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <div className="mt-3 flex flex-col gap-1 text-xs">
          {instituteHref ? (
            <Link
              href={instituteHref}
              className="text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {instituteName
                ? `See all ${totalCount.toLocaleString("en-US")} at ${instituteName} →`
                : `See all ${totalCount.toLocaleString("en-US")} →`}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-left text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              {expanded
                ? "Show less ↑"
                : `Show all ${totalCount.toLocaleString("en-US")} →`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
