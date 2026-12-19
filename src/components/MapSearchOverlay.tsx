"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SearchItem, SearchCategory } from "@/lib/search-index";

const CATEGORY_ORDER: SearchCategory[] = [
  "Researchers",
  "Topics",
  "Institutes",
  "Companies",
  "Investors",
  "Therapeutics",
  "Diagnostics",
  "Journals",
  "Conferences",
  "Opportunities",
];

const MAX_PER_CATEGORY = 3;
const MAX_TOTAL = 15;

function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
}

// Simple ranking: exact prefix > word-start > substring. Ties broken by
// shorter name first (closer match).
function score(name: string, nameLc: string, q: string): number {
  if (nameLc === q) return 100;
  if (nameLc.startsWith(q)) return 80;
  // Word-start match
  const words = nameLc.split(/\s+/);
  if (words.some((w) => w.startsWith(q))) return 60;
  if (nameLc.includes(q)) return 40;
  return 0;
}

export function MapSearchOverlay({ index }: { index: SearchItem[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Pre-normalize all names once
  const normalized = useMemo(
    () => index.map((item) => ({ ...item, _n: normalize(item.name) })),
    [index]
  );

  const results = useMemo(() => {
    const qn = normalize(q.trim());
    if (qn.length < 2) return [] as { item: SearchItem; s: number }[];
    const hits: { item: SearchItem; s: number }[] = [];
    for (const item of normalized) {
      const s = score(item.name, item._n, qn);
      if (s > 0) hits.push({ item, s });
    }
    hits.sort((a, b) => b.s - a.s || a.item.name.length - b.item.name.length);

    // Group by category and cap per category
    const perCat = new Map<SearchCategory, { item: SearchItem; s: number }[]>();
    for (const h of hits) {
      const bucket = perCat.get(h.item.category) || [];
      if (bucket.length < MAX_PER_CATEGORY) {
        bucket.push(h);
        perCat.set(h.item.category, bucket);
      }
    }

    const flat: { item: SearchItem; s: number }[] = [];
    for (const cat of CATEGORY_ORDER) {
      const list = perCat.get(cat);
      if (list) flat.push(...list);
      if (flat.length >= MAX_TOTAL) break;
    }
    return flat.slice(0, MAX_TOTAL);
  }, [q, normalized]);

  // Reset active index when results change
  useEffect(() => setActiveIdx(0), [results]);

  // Close on outside click
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed) return;
    // If a result is highlighted, open that
    if (open && results[activeIdx]) {
      router.push(results[activeIdx].item.href);
      setOpen(false);
      return;
    }
    router.push(`/researchers?q=${encodeURIComponent(trimmed)}`);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const showSuggestions = open && q.trim().length >= 2 && results.length > 0;

  // Group results back by category for display
  const grouped = useMemo(() => {
    const m = new Map<SearchCategory, SearchItem[]>();
    for (const { item } of results) {
      const list = m.get(item.category) || [];
      list.push(item);
      m.set(item.category, list);
    }
    return [...m.entries()];
  }, [results]);

  // Flat item-to-global-index for keyboard nav
  const flatItems = results.map((r) => r.item);

  return (
    <div
      ref={containerRef}
      className="absolute top-4 left-1/2 -translate-x-1/2 z-20 w-[min(92%,560px)]"
    >
      <form onSubmit={onSubmit}>
        <div className="relative">
          <input
            type="search"
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true); }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="Search researchers, labs, companies, trials, topics…"
            aria-label="Search the dataset"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            autoComplete="off"
            className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-900/95 backdrop-blur pl-4 pr-12 py-2.5 text-sm placeholder:text-zinc-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute right-1 top-1/2 -translate-y-1/2 rounded px-2.5 py-1 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            ↵
          </button>
        </div>
      </form>

      {showSuggestions && (
        <div className="mt-2 rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 shadow-lg max-h-[70vh] overflow-y-auto">
          {grouped.map(([cat, items]) => (
            <div key={cat} className="py-1">
              <div className="px-3 py-1 text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 border-b border-zinc-100 dark:border-zinc-900">
                {cat}
              </div>
              {items.map((item) => {
                const globalIdx = flatItems.indexOf(item);
                const isActive = globalIdx === activeIdx;
                return (
                  <Link
                    key={`${item.category}-${item.href}`}
                    href={item.href}
                    onMouseEnter={() => setActiveIdx(globalIdx)}
                    onClick={() => setOpen(false)}
                    className={`block px-3 py-1.5 text-sm transition-colors ${
                      isActive
                        ? "bg-zinc-100 dark:bg-zinc-800"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {item.name}
                      </span>
                      {item.meta && (
                        <span className="text-[11px] text-zinc-500 truncate shrink-0 max-w-[55%]">
                          {item.meta}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          ))}
          <div className="px-3 py-1.5 text-[11px] text-zinc-500 border-t border-zinc-100 dark:border-zinc-900">
            Press <kbd className="font-mono">↵</kbd> to search all researchers for &ldquo;{q}&rdquo;
          </div>
        </div>
      )}
    </div>
  );
}
