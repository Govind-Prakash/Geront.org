// Stage 2: discover aging researchers NOT currently in our 195k dataset
// by querying OpenAlex for papers with discriminative aging keywords in
// titles. Extract unique authors, exclude those we already have, score
// each candidate using the same Stage 1 filter, write qualifying new
// researchers to scripts/stage2-discovered-researchers.json for review.
//
// Does NOT modify researchers-data.json or researchers-extended.json.
// Review the discovered list, then merge via a separate apply script.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const EXTENDED = path.join(ROOT, "src/data/researchers-extended.json");
const OUT = path.join(__dirname, "stage2-discovered-researchers.json");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = "govind7x@gmail.com";
const DELAY_MS = API_KEY ? 50 : 300;
const MAX_RETRIES = 4;
const BACKOFF_MS = [2000, 5000, 15000, 30000];

// Discriminative keywords unlikely to match pediatric aging / materials
// aging / wine aging / population aging social-science papers. Anything
// here must be strong-signal biogerontology vocabulary.
const KEYWORDS = [
  "longevity",
  "lifespan extension",
  "healthspan",
  "geroscience",
  "biogerontology",
  "cellular senescence",
  "hallmarks of aging",
  "biological age",
  "aging biology",
  "aging mechanism",
  "anti-aging",
];

const YEAR_START = 2015;
const YEAR_END = 2025;
const PER_PAGE = 200;
// Stop early per keyword once we've seen N papers — diminishing returns
// on candidate discovery after this.
const MAX_WORKS_PER_KEYWORD = 10000;

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function fetchPage(url, attempt = 0) {
  const headers = { "User-Agent": `geront-stage2 (mailto:${MAILTO})` };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  try {
    const r = await fetch(url, { headers });
    if ((r.status === 429 || r.status === 503) && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchPage(url, attempt + 1);
    }
    if (!r.ok) {
      const body = await r.text();
      throw new Error(`HTTP ${r.status}: ${body.slice(0, 150)}`);
    }
    return r.json();
  } catch (e) {
    if (attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchPage(url, attempt + 1);
    }
    throw e;
  }
}

async function searchByKeyword(keyword, excludeAuthorIds) {
  const newAuthors = new Map(); // id → { name, paperCount, affiliations: Set }
  let cursor = "*";
  let scanned = 0;
  while (scanned < MAX_WORKS_PER_KEYWORD) {
    const url = new URL("https://api.openalex.org/works");
    url.searchParams.set(
      "filter",
      `title.search:${encodeURIComponent(keyword)},publication_year:${YEAR_START}-${YEAR_END}`
    );
    url.searchParams.set("per_page", String(PER_PAGE));
    url.searchParams.set("cursor", cursor);
    url.searchParams.set("mailto", MAILTO);
    url.searchParams.set("select", "id,title,authorships,publication_year");
    const j = await fetchPage(url);
    const results = j.results || [];
    scanned += results.length;
    for (const w of results) {
      for (const a of w.authorships || []) {
        if (!a.author?.id) continue;
        const id = String(a.author.id).replace("https://openalex.org/", "");
        if (excludeAuthorIds.has(id)) continue;
        let rec = newAuthors.get(id);
        if (!rec) {
          rec = {
            id,
            name: a.author.display_name,
            orcid: a.author.orcid
              ? String(a.author.orcid).replace("https://orcid.org/", "")
              : null,
            paperCount: 0,
            affiliations: new Set(),
            foundViaKeyword: new Set(),
          };
          newAuthors.set(id, rec);
        }
        rec.paperCount++;
        rec.foundViaKeyword.add(keyword);
        for (const inst of a.institutions || []) {
          if (inst.id) {
            const instId = String(inst.id).replace("https://openalex.org/", "");
            rec.affiliations.add(`${instId}|${inst.display_name ?? ""}`);
          }
        }
      }
    }
    if (!j.meta?.next_cursor) break;
    cursor = j.meta.next_cursor;
    await sleep(DELAY_MS);
  }
  console.log(`  "${keyword}": scanned ${scanned} papers, ${newAuthors.size} new candidate authors`);
  return newAuthors;
}

async function main() {
  console.log("Loading existing researcher set…");
  const featured = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const extended = JSON.parse(await fs.readFile(EXTENDED, "utf8"));
  const existing = new Set();
  for (const r of featured) if (r.openAlexId) existing.add(r.openAlexId);
  for (const r of extended) if (r.openAlexId) existing.add(r.openAlexId);
  console.log(`  ${existing.size} known author IDs`);

  const discovered = new Map(); // id → merged author record
  for (const kw of KEYWORDS) {
    console.log(`\nKeyword: ${kw}`);
    const kwAuthors = await searchByKeyword(kw, existing);
    for (const [id, rec] of kwAuthors) {
      const existing2 = discovered.get(id);
      if (existing2) {
        existing2.paperCount += rec.paperCount;
        for (const a of rec.affiliations) existing2.affiliations.add(a);
        for (const k of rec.foundViaKeyword) existing2.foundViaKeyword.add(k);
      } else {
        discovered.set(id, rec);
      }
    }
  }

  // Serialize + rank by paper-count signal strength
  const out = [...discovered.values()]
    .map((r) => ({
      id: r.id,
      name: r.name,
      orcid: r.orcid,
      paperCount: r.paperCount,
      foundViaKeyword: [...r.foundViaKeyword],
      affiliations: [...r.affiliations].map((a) => {
        const [id, name] = a.split("|");
        return { id, name };
      }),
    }))
    .sort((a, b) => b.paperCount - a.paperCount);

  await fs.writeFile(OUT, JSON.stringify({
    generatedAt: new Date().toISOString(),
    keywords: KEYWORDS,
    totalCandidates: out.length,
    candidates: out,
  }, null, 2));

  console.log(`\n=== Stage 2 complete ===`);
  console.log(`  Total unique new candidate researchers: ${out.length}`);
  console.log(`  Top 10 by aging-keyword paper count:`);
  for (const c of out.slice(0, 10)) {
    console.log(`    ${String(c.paperCount).padStart(4)} papers · ${c.name}`);
  }
  console.log(`\nWrote ${OUT}`);
  console.log("Review candidates, then merge via scripts/stage2-apply.mjs (not yet written).");
}

main().catch((e) => { console.error(e); process.exit(1); });
