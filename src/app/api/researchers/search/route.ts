// Server-side search over the full ~195k researcher corpus (featured
// + extended). The extended JSON is ~79MB — far too big to ship to
// the browser. This route reads it once per container at module
// scope, holds it parsed in memory, and filters per request.
//
// Expected cold-start: ~1-2s (JSON parse). Warm: <50ms per query.
//
// We load the JSON files via `createRequire` (not `import`) because
// a direct `import` of the 177k-element JSON blows up the TypeScript
// checker trying to infer a 177k-tuple type. `require` with a literal
// path keeps Next.js's file-tracer happy — unlike `fs.readFileSync`
// with a computed path, which trips a "traces whole project" warning
// and inflates the serverless bundle.

import { createRequire } from "node:module";
import { normalizeSearch, matchesTokens } from "@/lib/search-text";
import type { Researcher } from "@/data/researchers";

const require = createRequire(import.meta.url);
const FEATURED = require("../../../../data/researchers-data.json") as Researcher[];
const EXTENDED = require("../../../../data/researchers-extended.json") as Researcher[];

// Combined pool, featured first so unfiltered iteration encounters
// curated records before noisy ones.
const ALL: Researcher[] = [...FEATURED, ...EXTENDED];

// Precompute the normalized haystack ONCE per container so we don't
// redo the normalize work on every search. Memory cost: ~195k strings
// averaging ~80 bytes = ~15MB. Fine.
type Indexed = { r: Researcher; hay: string };
const INDEX: Indexed[] = ALL.map((r) => ({
  r,
  hay: normalizeSearch(
    `${r.name} ${r.country} ${r.focus ?? ""} ${r.affiliation ?? ""}`
  ),
}));

const DEFAULT_LIMIT = 100;
const MAX_LIMIT = 200;

export async function GET(req: Request) {
  const url = new URL(req.url);
  const rawQ = url.searchParams.get("q") ?? "";
  const country = url.searchParams.get("country");
  const limit = Math.min(
    MAX_LIMIT,
    Math.max(1, Number(url.searchParams.get("limit") ?? DEFAULT_LIMIT))
  );

  const tokens = normalizeSearch(rawQ).split(" ").filter(Boolean);
  if (!tokens.length && !country) {
    return Response.json({ results: [], total: 0, truncated: false });
  }

  const matches: Researcher[] = [];
  let total = 0;
  for (let i = 0; i < INDEX.length; i++) {
    const { r, hay } = INDEX[i];
    if (country && r.country !== country) continue;
    if (tokens.length && !matchesTokens(hay, tokens)) continue;
    total++;
    if (matches.length < limit) matches.push(r);
    // Soft cap total scan at 300 matches for responsiveness; we never
    // return more than `limit` records but counting past 300 is wasteful.
    if (total >= 300) {
      return Response.json({ results: matches, total, truncated: true });
    }
  }
  return Response.json({ results: matches, total, truncated: false });
}
