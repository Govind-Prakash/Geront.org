"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { RankedResearcher } from "@/lib/ranking";

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function initialsColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
  const hues = [160, 180, 200, 220, 250, 20, 350];
  return `hsl(${hues[Math.abs(hash) % hues.length]} 55% 45%)`;
}

export function RankTop3({
  top,
  scoreLabel,
}: {
  top: RankedResearcher[];
  scoreLabel: string;
}) {
  if (top.length === 0) return null;
  return (
    <div className="flex items-center gap-3">
      {top.map((r) => (
        <Squircle key={r.slug} r={r} scoreLabel={scoreLabel} />
      ))}
    </div>
  );
}

function Squircle({
  r,
  scoreLabel,
}: {
  r: RankedResearcher;
  scoreLabel: string;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <Link
        href={`/researchers/${r.slug}`}
        aria-label={`${r.name}, rank ${r.rank}`}
        className="group relative block h-12 w-12 overflow-hidden rounded-xl ring-1 ring-zinc-200 transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:ring-zinc-800"
      >
        {r.photo ? (
          <Image
            src={r.photo}
            alt=""
            width={48}
            height={48}
            className="h-12 w-12 object-cover"
          />
        ) : (
          <span
            className="flex h-12 w-12 items-center justify-center text-[13px] font-semibold text-white"
            style={{ backgroundColor: initialsColor(r.name) }}
            aria-hidden
          >
            {initials(r.name)}
          </span>
        )}
      </Link>
      <span
        className="pointer-events-none absolute -bottom-1 -left-1 flex min-w-[20px] items-center justify-center rounded-md bg-zinc-900 px-1 py-[1px] text-[10px] font-bold italic text-white ring-1 ring-white dark:bg-zinc-100 dark:text-zinc-900 dark:ring-zinc-950"
        aria-hidden
      >
        #{r.rank}
      </span>

      {hovered && <HoverCard r={r} scoreLabel={scoreLabel} />}
    </div>
  );
}

function HoverCard({
  r,
  scoreLabel,
}: {
  r: RankedResearcher;
  scoreLabel: string;
}) {
  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute left-1/2 top-full z-30 mt-3 w-[220px] -translate-x-1/2 rounded-md border border-zinc-200 bg-white px-3 py-2.5 text-left shadow-lg dark:border-zinc-800 dark:bg-zinc-950"
    >
      {/* triangle pointing up at the squircle */}
      <span
        aria-hidden
        className="absolute -top-[5px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-l border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
      />
      <div className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100 truncate">
        {r.name}
      </div>
      {r.affiliation && (
        <div className="mt-0.5 text-[11px] text-zinc-500 truncate">
          {r.affiliation}
        </div>
      )}
      <div className="mt-0.5 text-[11px] text-zinc-500">
        {r.country}
        <span className="ml-1 text-zinc-400">· #{r.countryRank} in country</span>
      </div>
      <div className="mt-2 flex items-baseline justify-between border-t border-zinc-100 pt-1.5 dark:border-zinc-900">
        <span className="text-[10px] uppercase tracking-[0.1em] text-zinc-500">
          {scoreLabel}
        </span>
        <span className="text-[13px] font-semibold tabular-nums text-zinc-900 dark:text-zinc-100">
          {r.score.toLocaleString("en-US")}
        </span>
      </div>
    </div>
  );
}
