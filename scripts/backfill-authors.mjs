// Backfill trimmed authors + journal into publications.json.
//
// Strategy:
//   1. Walk scripts/aging-topic-works-global/*.jsonl (657MB) and build a
//      Map<openAlexId, { authors, venue }>. All our topic-matched works
//      already include authorships.
//   2. Scan publications.json for every work's openAlexId. Collect IDs
//      not already covered by the topic-crawl index.
//   3. Batch-fetch the missing ones from OpenAlex via
//      filter=ids.openalex:W1|W2|... (100 IDs per request).
//   4. Walk publications.json again, attach { authors, venue } to each
//      agingWorks and works entry.
//
// authors is trimmed to { first: [name,...], last: name|null, total: N }
// to keep the JSON manageable (~120 bytes per work vs ~500+).
//
// Env: OPENALEX_API_KEY, MAILTO
// Usage: OPENALEX_API_KEY=... node scripts/backfill-authors.mjs

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WORKS_DIR = path.join(__dirname, "aging-topic-works-global");
const PUBS = path.join(ROOT, "src/data/publications.json");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = process.env.MAILTO || "hello@geront.org";
const BATCH = 50;
const DELAY_MS = 150;
const MAX_RETRIES = 5;
const BACKOFF_MS = [2000, 5000, 15000, 30000, 60000];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function trimAuthorships(authorships) {
  if (!authorships || !authorships.length) return null;
  const names = authorships.map((a) => a.name || a.display_name || "?");
  const total = names.length;
  const first = names.slice(0, 3);
  const last = total > 3 ? names[total - 1] : null;
  return { first, last, total };
}

async function buildFromCrawl() {
  const idx = new Map();
  const files = (await fs.readdir(WORKS_DIR)).filter((f) => f.endsWith(".jsonl"));
  for (const f of files) {
    const rl = readline.createInterface({ input: createReadStream(path.join(WORKS_DIR, f)), crlfDelay: Infinity });
    let n = 0;
    for await (const line of rl) {
      if (!line) continue;
      const w = JSON.parse(line);
      const oa = w.id;
      if (!oa || idx.has(oa)) continue;
      idx.set(oa, {
        authors: trimAuthorships(w.authorships),
        venue: w.venue || null,
      });
      n++;
    }
    console.log(`  ${f}: +${n} entries`);
  }
  console.log(`topic-crawl index: ${idx.size} works`);
  return idx;
}

async function fetchBatch(ids) {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("filter", `ids.openalex:${ids.join("|")}`);
  url.searchParams.set("select", "id,authorships,primary_location");
  url.searchParams.set("per_page", "100");
  url.searchParams.set("mailto", MAILTO);
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const headers = { "User-Agent": `geront-backfill (mailto:${MAILTO})` };
    if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
    let res;
    try {
      res = await fetch(url, { headers });
    } catch (e) {
      if (attempt < MAX_RETRIES) { await sleep(BACKOFF_MS[attempt]); continue; }
      throw e;
    }
    if (res.ok) {
      try {
        return await res.json();
      } catch (e) {
        if (attempt < MAX_RETRIES) { await sleep(BACKOFF_MS[attempt]); continue; }
        throw e;
      }
    }
    if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      continue;
    }
    const body = await res.text().catch(() => "");
    throw new Error(`OpenAlex ${res.status}: ${body.slice(0, 200)}`);
  }
  throw new Error("retries exhausted");
}

async function fetchMissing(missing) {
  const asArr = [...missing];
  console.log(`\nFetching ${asArr.length} missing works via batch /works…`);
  const idx = new Map();
  let fetched = 0;
  const startedAt = Date.now();
  for (let i = 0; i < asArr.length; i += BATCH) {
    const chunk = asArr.slice(i, i + BATCH);
    try {
      const j = await fetchBatch(chunk);
      for (const w of j.results || []) {
        const oa = w.id?.replace("https://openalex.org/", "");
        if (!oa) continue;
        const authorships = (w.authorships || []).map((a) => ({
          name: a.author?.display_name || "?",
        }));
        idx.set(oa, {
          authors: trimAuthorships(authorships),
          venue: w.primary_location?.source?.display_name || null,
        });
        fetched++;
      }
    } catch (e) {
      console.error(`  batch ${i}-${i + BATCH} ERR: ${e.message}`);
    }
    if (i > 0 && (i / BATCH) % 10 === 0) {
      const elapsed = (Date.now() - startedAt) / 1000;
      const rate = fetched / elapsed;
      const eta = Math.round((asArr.length - i) / BATCH / Math.max(0.1, (i + BATCH) / elapsed) / 60);
      console.log(`  ${i}/${asArr.length} · ${fetched} fetched · ${rate.toFixed(0)} works/s · ETA ${eta}m`);
    }
    await sleep(DELAY_MS);
  }
  console.log(`\nfetched ${fetched} / ${asArr.length}`);
  return idx;
}

async function main() {
  console.log("Building authorships index from topic crawl…");
  const crawlIdx = await buildFromCrawl();

  console.log("\nScanning publications.json for all work IDs…");
  const pubs = JSON.parse(await fs.readFile(PUBS, "utf8"));
  const allIds = new Set();
  let totalWorks = 0;
  for (const slug of Object.keys(pubs)) {
    const e = pubs[slug];
    for (const list of [e?.agingWorks || [], e?.works || []]) {
      for (const w of list) {
        totalWorks++;
        if (w.openAlexId) {
          const prefixed = w.openAlexId.startsWith("https://openalex.org/") ? w.openAlexId : `https://openalex.org/${w.openAlexId}`;
          allIds.add(prefixed);
        }
      }
    }
  }
  console.log(`  total work entries: ${totalWorks}`);
  console.log(`  unique work IDs:    ${allIds.size}`);

  // Crawl stored short IDs (W123, no prefix); publications.json likewise.
  // Normalize both to short form for lookup.
  const stripPrefix = (id) => id.replace("https://openalex.org/", "");
  const covered = [...allIds].filter((id) => crawlIdx.has(stripPrefix(id)));
  const missing = [...allIds].filter((id) => !crawlIdx.has(stripPrefix(id)));
  console.log(`  covered by crawl:   ${covered.length} (${((covered.length/allIds.size)*100).toFixed(1)}%)`);
  console.log(`  missing (need API): ${missing.length}`);

  let fetchedIdx = new Map();
  if (missing.length > 0) {
    // Strip the https prefix for the filter
    const missingStripped = missing.map((id) => id.replace("https://openalex.org/", ""));
    fetchedIdx = await fetchMissing(missingStripped);
  }

  console.log("\nBackfilling publications.json…");
  let updatedWorks = 0;
  let attachedAuthors = 0;
  let attachedVenue = 0;
  for (const slug of Object.keys(pubs)) {
    const e = pubs[slug];
    for (const listName of ["agingWorks", "works"]) {
      const list = e?.[listName];
      if (!list) continue;
      for (const w of list) {
        if (!w.openAlexId) continue;
        const stripped = w.openAlexId.replace("https://openalex.org/", "");
        const hit = crawlIdx.get(stripped) || fetchedIdx.get(stripped);
        if (!hit) continue;
        if (hit.authors && !w.authors) { w.authors = hit.authors; attachedAuthors++; }
        if (hit.venue && !w.venue) { w.venue = hit.venue; attachedVenue++; }
        updatedWorks++;
      }
    }
  }

  await fs.writeFile(PUBS, JSON.stringify(pubs));
  console.log(`\nDone.`);
  console.log(`  works updated:       ${updatedWorks}`);
  console.log(`  authors attached:    ${attachedAuthors}`);
  console.log(`  venues attached:     ${attachedVenue}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
