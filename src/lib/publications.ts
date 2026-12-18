// Load per-researcher publication data from sharded JSON files.
//
// publications.json (~186 MB) exceeded GitHub's 100 MB limit, so it was
// split into 27 per-letter shards under src/data/publications/<a-z|_>.json.
// Each shard is a Record<slug, WorkEntry>.
//
// Shards are loaded from disk at build time (SSG) and cached in-memory per
// server process, so each shard is parsed at most once during a build even
// though generateStaticParams emits 18k+ researcher pages.

import fs from "node:fs";
import path from "node:path";

export type Work = {
  openAlexId: string | null;
  title: string;
  year: number | null;
  doi: string | null;
  citedBy: number;
  venue: string | null;
  source?: string;
  authors?: {
    first: string[];
    last: string | null;
    total: number;
  };
};

export type WorkEntry = {
  agingWorks?: Work[];
  agingTotal?: number;
  works?: Work[];
  error?: string;
};

type Shard = Record<string, WorkEntry>;

const cache = new Map<string, Shard>();

function shardKeyFor(slug: string): string {
  const first = (slug[0] || "_").toLowerCase();
  return /^[a-z]$/.test(first) ? first : "_";
}

function loadShard(key: string): Shard {
  const hit = cache.get(key);
  if (hit) return hit;
  const file = path.join(process.cwd(), "src/data/publications", `${key}.json`);
  try {
    const raw = fs.readFileSync(file, "utf8");
    const shard = JSON.parse(raw) as Shard;
    cache.set(key, shard);
    return shard;
  } catch {
    const empty: Shard = {};
    cache.set(key, empty);
    return empty;
  }
}

export function getPublications(slug: string): WorkEntry | undefined {
  return loadShard(shardKeyFor(slug))[slug];
}
