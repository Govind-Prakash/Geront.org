// Aggregate counts for the world map visualization:
//   - researchers per institute (via OpenAlex institutionId)
//   - researchers per country
//
// Writes src/data/map-aggregates.json which the client-side map imports.
// Small file (~10KB) — no bundle-size concern.
//
// Uses BOTH featured and extended tiers so the map reflects the whole
// corpus, not just displayed researchers.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FEATURED = path.join(ROOT, "src/data/researchers-data.json");
const EXTENDED = path.join(ROOT, "src/data/researchers-extended.json");
const INSTITUTES = path.join(ROOT, "src/data/institutes.ts");
const OUT = path.join(ROOT, "src/data/map-aggregates.json");

async function main() {
  const featured = JSON.parse(await fs.readFile(FEATURED, "utf8"));
  const extended = JSON.parse(await fs.readFile(EXTENDED, "utf8"));
  const all = [...featured, ...extended];
  console.log(`total researchers across tiers: ${all.length}`);

  // Pull our institute slugs from institutes.ts to filter — we only care
  // about counts for institutes we actually render on the map.
  const instituteSrc = await fs.readFile(INSTITUTES, "utf8");
  const instituteSlugs = [...instituteSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
  const instituteBySlug = new Set(instituteSlugs);

  // Count researchers per OpenAlex institutionId
  const byInstitutionId = new Map();
  for (const r of all) {
    if (!r.institutionId) continue;
    byInstitutionId.set(r.institutionId, (byInstitutionId.get(r.institutionId) || 0) + 1);
  }

  // Match institutes by name → OpenAlex institution name. Our institutes.ts
  // uses richer names ("Harvard Paul F. Glenn Center for Biology of Aging")
  // than OpenAlex ("Harvard University"), so plain-equality matching misses
  // most entries. Use token-overlap: strip stopwords, lowercase, split, and
  // match institute → the OpenAlex institution that shares the most tokens.
  const STOPWORDS = new Set([
    "the", "of", "for", "and", "on", "in", "at", "to", "a", "an",
    "institute", "institutes", "center", "centre", "centers", "centres",
    "university", "universities", "college", "school", "schools",
    "research", "laboratory", "labs", "lab", "department", "dept",
    "foundation", "society", "association", "council", "group",
    "biology", "aging", "ageing", "medicine", "medical", "health",
  ]);
  function tokens(name) {
    return new Set(
      name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    );
  }

  const byInstitutionName = new Map(); // oa-name-lower → { count, tokens }
  for (const r of all) {
    if (!r.institutionName) continue;
    const key = r.institutionName.toLowerCase();
    const prev = byInstitutionName.get(key);
    if (prev) prev.count++;
    else byInstitutionName.set(key, { count: 1, tokens: tokens(r.institutionName), name: r.institutionName });
  }
  // Pre-rank OpenAlex institutions by count to speed up matching (prefer
  // big ones when ties)
  const oaList = [...byInstitutionName.values()].sort((a, b) => b.count - a.count);

  const instituteNameRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"/g;
  const perInstitute = {};
  let m;
  while ((m = instituteNameRe.exec(instituteSrc)) !== null) {
    const [, slug, name] = m;
    const key = name.toLowerCase();
    // 1. Exact match first
    const exact = byInstitutionName.get(key);
    if (exact) { perInstitute[slug] = exact.count; continue; }
    // 2. Token-overlap: find OA institutions whose tokens are a superset or
    //    heavily overlap. Scoring: |intersection| / |institute tokens|.
    //    Require overlap >= 0.6 AND at least 1 significant shared token.
    const ourTokens = tokens(name);
    if (ourTokens.size === 0) { perInstitute[slug] = 0; continue; }
    let best = 0;
    for (const oa of oaList) {
      let hit = 0;
      for (const t of ourTokens) if (oa.tokens.has(t)) hit++;
      if (hit === 0) continue;
      const score = hit / ourTokens.size;
      if (score >= 0.6 && oa.count > best) best = oa.count;
    }
    perInstitute[slug] = best;
  }

  // Country counts (featured tier is sufficient here — extended tier
  // doesn't carry display-name countries, only OpenAlex 2-letter codes)
  const byCountry = {};
  for (const r of featured) {
    if (!r.country || r.country === "—") continue;
    byCountry[r.country] = (byCountry[r.country] || 0) + 1;
  }

  const topInstitutes = Object.entries(perInstitute).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const topCountries = Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 10);

  console.log(`\ninstitutes matched in count map: ${Object.values(perInstitute).filter((n) => n > 0).length} / ${Object.keys(perInstitute).length}`);
  console.log(`top 10 institutes:`);
  for (const [s, n] of topInstitutes) console.log(`  ${String(n).padStart(4)} ${s}`);
  console.log(`\ntop 10 countries:`);
  for (const [c, n] of topCountries) console.log(`  ${String(n).padStart(4)} ${c}`);

  await fs.writeFile(OUT, JSON.stringify({ perInstitute, byCountry }, null, 0));
  console.log(`\nwrote ${OUT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
