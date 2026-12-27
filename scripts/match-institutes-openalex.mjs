// Match each curated institute to its OpenAlex institution ID(s) using
// two signals, then merge:
//
// 1) API lookup — query OpenAlex /institutions?search={name} (polite pool)
//    with country filter. Take top 3 hits.
//
// 2) Bootstrap — for each institute, find researchers whose free-text
//    `affiliation` string contains the institute's distinctive tokens
//    (longest non-stopword words). Collect institutionIds[] from those
//    researchers, count by frequency. Top IDs are the current-reality
//    signal (even if the researcher pool skews toward some institutes).
//
// Confidence = agreement between (1) and (2) + concentration of (2).
//
// Writes:
//   scripts/institute-openalex-candidates.json  — per institute: candidate IDs,
//                                                 source, sample affiliations,
//                                                 auto-accept flag
//
// Does NOT modify institutes.ts. Review the output, then apply via a
// follow-up script.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const INST_TS = path.join(ROOT, "src/data/institutes.ts");
const RES = path.join(ROOT, "src/data/researchers-data.json");
const OUT = path.join(__dirname, "institute-openalex-candidates.json");

const MAILTO = "govind7x@gmail.com";
const API_KEY = process.env.OPENALEX_API_KEY || "";
const API_DELAY = API_KEY ? 50 : 500; // paid tier allows faster pacing
const API_URL = "https://api.openalex.org/institutions";
const MAX_RETRIES = 5;
const BACKOFF_MS = [1000, 3000, 8000, 20000, 60000];

const COUNTRY_CODE = {
  USA: "US",
  UK: "GB",
  Germany: "DE",
  France: "FR",
  Netherlands: "NL",
  Belgium: "BE",
  Switzerland: "CH",
  Austria: "AT",
  Denmark: "DK",
  Sweden: "SE",
  Norway: "NO",
  Finland: "FI",
  Ireland: "IE",
  Portugal: "PT",
  Spain: "ES",
  Italy: "IT",
  Greece: "GR",
  Poland: "PL",
  Israel: "IL",
  Russia: "RU",
  China: "CN",
  Taiwan: "TW",
  Japan: "JP",
  "South Korea": "KR",
  Singapore: "SG",
  India: "IN",
  Australia: "AU",
  "New Zealand": "NZ",
  Canada: "CA",
  Brazil: "BR",
  Mexico: "MX",
  Argentina: "AR",
  Chile: "CL",
  "South Africa": "ZA",
  Egypt: "EG",
  "Saudi Arabia": "SA",
  UAE: "AE",
  Iran: "IR",
  Pakistan: "PK",
  Turkey: "TR",
  "Czech Republic": "CZ",
  Hungary: "HU",
};

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function parseInstitutes() {
  const require = createRequire(import.meta.url);
  // institutes.ts is a plain array literal. Easiest: require the pre-built
  // JSON if one exists, or parse the TS via regex.
  const src = require("node:fs").readFileSync(INST_TS, "utf8");
  // Extract each object literal between the INSTITUTES array braces.
  const bodyMatch = src.match(/INSTITUTES:\s*Institute\[\]\s*=\s*\[([\s\S]*)\];/);
  if (!bodyMatch) throw new Error("INSTITUTES array not found in institutes.ts");
  const body = bodyMatch[1];
  // Each institute literal: { ... },
  const literals = body.match(/\{[^{}]*\}/g) || [];
  return literals
    .map((lit) => {
      const slug = lit.match(/slug:\s*"([^"]+)"/)?.[1];
      const name = lit.match(/name:\s*"([^"]+)"/)?.[1];
      const city = lit.match(/city:\s*"([^"]+)"/)?.[1];
      const country = lit.match(/country:\s*"([^"]+)"/)?.[1];
      return slug && name ? { slug, name, city, country } : null;
    })
    .filter(Boolean);
}

// Strip parenthetical context (e.g., "(University of Cologne)" or
// "(Aging groups)"), which suppresses OpenAlex search results.
function cleanSearchName(name) {
  return name.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

async function searchOnce(query, country, attempt = 0) {
  const url = new URL(API_URL);
  url.searchParams.set("search", query);
  url.searchParams.set("mailto", MAILTO);
  const cc = COUNTRY_CODE[country];
  if (cc) url.searchParams.set("filter", `country_code:${cc}`);
  url.searchParams.set("per_page", "5");
  const headers = {};
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  try {
    const r = await fetch(url, { headers });
    if (r.status === 429 && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return searchOnce(query, country, attempt + 1);
    }
    if (!r.ok) return [];
    const j = await r.json();
    return (j.results || []).map((h) => ({
      id: String(h.id).replace("https://openalex.org/", ""),
      name: h.display_name,
      country: h.country_code,
      worksCount: h.works_count,
    }));
  } catch {
    if (attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return searchOnce(query, country, attempt + 1);
    }
    return [];
  }
}

// Validate that an API hit is the SAME institute, not a parent org.
// Require the hit's display_name to cover at least half of our institute
// name's distinctive tokens. Prevents "Harvard Paul F. Glenn Center for
// Biology of Aging" from falsely matching to "Harvard University".
function isValidMatch(instName, hitName) {
  // Use the cleaned name for validation — parenthetical context like
  // "(University of Cambridge affiliated)" would otherwise inflate the
  // token count and reject legitimate matches.
  const instTokens = distinctiveTokens(cleanSearchName(instName));
  if (instTokens.length === 0) return true;
  const hitTokens = new Set(distinctiveTokens(hitName));
  let hits = 0;
  for (const t of instTokens) if (hitTokens.has(t)) hits++;
  return hits >= Math.max(1, Math.ceil(instTokens.length / 2));
}

// Try progressively shorter / different queries. First the cleaned full
// name, then acronym (first all-caps word). No first-word fallback —
// that falsely matched "University of Pittsburgh Aging Institute" to
// "University" results. Every returned hit is validated via isValidMatch
// before inclusion.
async function fetchOpenAlexCandidates(name, country) {
  const clean = cleanSearchName(name);
  const tries = [clean];
  const acronym = (clean.match(/\b[A-Z]{2,}\b/) || [])[0];
  if (acronym && acronym !== clean) tries.push(acronym);

  const seen = new Set();
  const all = [];
  for (const q of tries) {
    const hits = await searchOnce(q, country);
    for (const h of hits) {
      if (seen.has(h.id)) continue;
      if (!isValidMatch(name, h.name)) continue;
      seen.add(h.id);
      all.push(h);
    }
    if (all.length >= 3) break;
    await sleep(API_DELAY);
  }
  return all;
}

const STOPWORDS = new Set([
  "the","of","for","and","on","in","at","to","a","an",
  "institute","center","centre","university","college","school",
  "research","laboratory","lab","department","dept","de","la","du","del",
]);

function distinctiveTokens(name) {
  return name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t.length > 3 && !STOPWORDS.has(t));
}

function bootstrapFrequency(institute, researchers) {
  const tokens = distinctiveTokens(institute.name);
  if (tokens.length === 0) return { counts: {}, totalMatches: 0 };
  // Candidate researchers: affiliation string contains at least MIN_HITS of
  // the distinctive tokens. For short institute names (1-2 tokens) require
  // all; for longer names, require at least 2. Prevents over-strictness on
  // multi-word center-within-university names where researchers' OpenAlex
  // affiliation is just the parent university name.
  const minHits = Math.min(tokens.length, Math.max(2, Math.ceil(tokens.length / 2)));
  const candidates = researchers.filter((r) => {
    if (!r.affiliation) return false;
    const aff = r.affiliation.toLowerCase();
    let hits = 0;
    for (const t of tokens) if (aff.includes(t)) hits++;
    return hits >= minHits;
  });
  const counts = {};
  for (const r of candidates) {
    const ids = r.institutionIds || (r.institutionId ? [r.institutionId] : []);
    for (const id of ids) counts[id] = (counts[id] ?? 0) + 1;
  }
  return { counts, totalMatches: candidates.length };
}

async function main() {
  const institutes = parseInstitutes();
  const researchers = JSON.parse(await fs.readFile(RES, "utf8"));
  console.log(`${institutes.length} institutes, ${researchers.length} researchers`);

  const out = [];
  for (let i = 0; i < institutes.length; i++) {
    const inst = institutes[i];
    const boot = bootstrapFrequency(inst, researchers);
    const topBoot = Object.entries(boot.counts).sort((a, b) => b[1] - a[1]).slice(0, 3);

    const api = await fetchOpenAlexCandidates(inst.name, inst.country);
    await sleep(API_DELAY);

    // Confidence: do the top API hit and top bootstrap ID agree?
    const bootTopId = topBoot[0]?.[0];
    const bootTopShare = topBoot[0] ? topBoot[0][1] / boot.totalMatches : 0;
    const apiTopId = api[0]?.id;
    const agreement = bootTopId && apiTopId && bootTopId === apiTopId;

    let confidence, suggestedIds;
    if (agreement && bootTopShare >= 0.5) {
      confidence = "high";
      suggestedIds = [bootTopId];
    } else if (api.length > 0 && apiTopId) {
      confidence = bootTopShare >= 0.4 ? "medium" : "low";
      suggestedIds = [apiTopId];
    } else if (bootTopId && bootTopShare >= 0.7) {
      confidence = "medium";
      suggestedIds = [bootTopId];
    } else {
      confidence = "none";
      suggestedIds = [];
    }

    out.push({
      slug: inst.slug,
      name: inst.name,
      country: inst.country,
      confidence,
      suggestedIds,
      agreement,
      bootstrap: {
        totalMatches: boot.totalMatches,
        top: topBoot.map(([id, n]) => ({
          id,
          count: n,
          share: Number((n / boot.totalMatches).toFixed(2)),
          sample:
            researchers.find((r) =>
              (r.institutionIds || (r.institutionId ? [r.institutionId] : [])).includes(id)
            )?.institutionName,
        })),
      },
      api: api.slice(0, 3).map((a) => ({
        id: a.id,
        name: a.name,
        country: a.country,
        worksCount: a.worksCount,
      })),
    });

    if ((i + 1) % 25 === 0) console.log(`  processed ${i + 1}/${institutes.length}`);
  }

  await fs.writeFile(OUT, JSON.stringify(out, null, 2));

  const buckets = { high: 0, medium: 0, low: 0, none: 0 };
  for (const r of out) buckets[r.confidence]++;
  console.log("\nConfidence buckets:");
  console.log(`  high:    ${buckets.high}`);
  console.log(`  medium:  ${buckets.medium}`);
  console.log(`  low:     ${buckets.low}`);
  console.log(`  none:    ${buckets.none}`);
  console.log(`\nWrote ${OUT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
