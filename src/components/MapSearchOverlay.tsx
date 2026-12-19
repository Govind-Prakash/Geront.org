"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

// Floating search bar overlaid on the map hero. On submit, routes to
// /researchers?q=<query>; /researchers reads q param and pre-fills its
// internal search state.
export function MapSearchOverlay() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed) return;
    router.push(`/researchers?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="absolute top-4 left-1/2 -translate-x-1/2 z-10 w-[min(90%,520px)]"
    >
      <div className="relative">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search researchers, labs, companies, trials, topics…"
          aria-label="Search the dataset"
          className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white/90 dark:bg-zinc-900/90 backdrop-blur pl-4 pr-12 py-2.5 text-sm placeholder:text-zinc-500 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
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
  );
}
