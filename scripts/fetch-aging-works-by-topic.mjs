// Per-researcher fetch of aging works by TOPIC (not venue).
//
// For each researcher with openAlexId, query:
//   /works?filter=author.id:X,topics.id:T1|T2|...
// paginated at 200/page. Writes per-researcher JSON to
// scripts/aging-works-by-topic/<slug>.json so merge can run offline.
//
// Resumable: skips researchers whose output file exists.
//
// Env: OPENALEX_API_KEY, MAILTO
// Usage: OPENALEX_API_KEY=... node scripts/fetch-aging-works-by-topic.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const TOPICS_CFG = path.join(__dirname, "aging-topics.json");
const OUT_DIR = path.join(__dirname, "aging-works-by-topic");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = process.env.MAILTO || "hello@geront.org";
const PER_PAGE = 200;
const DELAY_MS = API_KEY ? 100 : 400;
const MAX_RETRIES = 5;
const BACKOFF_MS = [2000, 5000, 15000, 30000, 60000];
const MAX_PAGES = 5; // cap: 5 × 200 = 1000 topic-matched works per researcher

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchPage(url, attempt = 0) {
  const headers = { "User-Agent": `geront-topics (mailto:${MAILTO})` };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  let res;
  try {
    res = await fetch(url, { headers });
  } catch (e) {
    if (attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchPage(url, attempt + 1);
    }
    throw e;
  }
  if (res.ok) return res.json();
  if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
    await sleep(BACKOFF_MS[attempt]);
    return fetchPage(url, attempt + 1);
  }
  const body = await res.text().catch(() => "");
  throw new Error(`OpenAlex ${res.status}: ${body.slice(0, 120)}`);
}

async function fetchResearcherTopics(authorId, topicFilter) {
  const works = [];
  let cursor = "*";
  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL("https://api.openalex.org/works");
    url.searchParams.set("filter", `author.id:${authorId},topics.id:${topicFilter}`);
    url.searchParams.set(
      "select",
      "id,title,publication_year,doi,cited_by_count,primary_location,primary_topic"
    );
    url.searchParams.set("per_page", String(PER_PAGE));
    url.searchParams.set("cursor", cursor);
    url.searchParams.set("mailto", MAILTO);
    const j = await fetchPage(url);
    for (const w of j.results || []) {
      works.push({
        openAlexId: w.id?.replace("https://openalex.org/", "") || null,
        title: w.title || "Untitled",
        year: w.publication_year ?? null,
        doi: w.doi?.replace("https://doi.org/", "") || null,
        citedBy: w.cited_by_count ?? 0,
        venue: w.primary_location?.source?.display_name || null,
        topic: w.primary_topic?.id?.replace("https://openalex.org/", "") || null,
      });
    }
    cursor = j.meta?.next_cursor;
    if (!cursor || j.results.length < PER_PAGE) break;
    await sleep(50);
  }
  return works;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const { topics } = JSON.parse(await fs.readFile(TOPICS_CFG, "utf8"));
  const topicFilter = topics.map((t) => t.id).join("|");

  const withOa = researchers.filter((r) => r.openAlexId);
  console.log(`${withOa.length} researchers to query`);
  console.log(`topic filter: ${topicFilter}`);
  console.log(`API key: ${API_KEY ? "yes" : "no"}`);

  const existing = new Set(await fs.readdir(OUT_DIR));
  let fetched = 0;
  let skipped = 0;
  let errors = 0;
  let totalWorks = 0;
  const startedAt = Date.now();

  for (let i = 0; i < withOa.length; i++) {
    const r = withOa[i];
    const outName = `${r.slug}.json`;
    if (existing.has(outName)) {
      skipped++;
      continue;
    }
    try {
      const works = await fetchResearcherTopics(r.openAlexId, topicFilter);
      await fs.writeFile(path.join(OUT_DIR, outName), JSON.stringify(works));
      fetched++;
      totalWorks += works.length;
      if (fetched % 25 === 0) {
        const elapsed = (Date.now() - startedAt) / 1000;
        const rate = fetched / elapsed;
        const eta = Math.round((withOa.length - i - 1 - skipped) / rate / 60);
        console.log(
          `[${String(i + 1).padStart(4)}/${withOa.length}] ${r.slug.padEnd(40).slice(0, 40)} ${String(works.length).padStart(4)} works · ${rate.toFixed(1)}/s · ETA ${eta}m · total ${totalWorks}`
        );
      }
    } catch (e) {
      console.error(`  ERR ${r.slug}: ${e.message}`);
      errors++;
    }
    await sleep(DELAY_MS);
  }

  console.log(`\nDone. fetched ${fetched}, skipped ${skipped}, errors ${errors}, total works ${totalWorks}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
