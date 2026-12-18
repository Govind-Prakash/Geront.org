// Global crawl: all works tagged with our 7 aging topics across 2015-2025,
// with full authorships. One JSONL file per topic (since OpenAlex paginates
// per filter), to allow resumable retries.
//
// Env: OPENALEX_API_KEY, MAILTO
// Usage: OPENALEX_API_KEY=... node scripts/crawl-aging-topics-global.mjs

import fs from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TOPICS_CFG = path.join(__dirname, "aging-topics.json");
const OUT_DIR = path.join(__dirname, "aging-topic-works-global");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = process.env.MAILTO || "hello@geront.org";
const PER_PAGE = 200;
const DELAY_MS = API_KEY ? 50 : 300;
const MAX_RETRIES = 5;
const BACKOFF_MS = [2000, 5000, 15000, 30000, 60000];
const YEAR_START = 2015;
const YEAR_END = 2025;

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function fetchPage(url, attempt = 0) {
  const headers = { "User-Agent": `geront-topic-crawl (mailto:${MAILTO})` };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  let res;
  try {
    res = await fetch(url, { headers });
  } catch (e) {
    if (attempt < MAX_RETRIES) { await sleep(BACKOFF_MS[attempt]); return fetchPage(url, attempt + 1); }
    throw e;
  }
  if (res.ok) {
    try {
      return await res.json();
    } catch (e) {
      if (attempt < MAX_RETRIES) { await sleep(BACKOFF_MS[attempt]); return fetchPage(url, attempt + 1); }
      throw e;
    }
  }
  if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
    await sleep(BACKOFF_MS[attempt]);
    return fetchPage(url, attempt + 1);
  }
  const body = await res.text().catch(() => "");
  throw new Error(`OpenAlex ${res.status}: ${body.slice(0, 120)}`);
}

async function crawlTopicYear(topicId, year, writer) {
  let cursor = "*";
  let got = 0;
  while (true) {
    const url = new URL("https://api.openalex.org/works");
    url.searchParams.set("filter", `topics.id:${topicId},publication_year:${year}`);
    url.searchParams.set(
      "select",
      "id,title,publication_year,doi,cited_by_count,authorships,primary_location,primary_topic"
    );
    url.searchParams.set("per_page", String(PER_PAGE));
    url.searchParams.set("cursor", cursor);
    url.searchParams.set("mailto", MAILTO);
    const j = await fetchPage(url);
    for (const w of j.results || []) {
      // Trim authorships to what we need
      const trim = {
        id: w.id?.replace("https://openalex.org/", ""),
        title: w.title || "Untitled",
        year: w.publication_year ?? null,
        doi: w.doi?.replace("https://doi.org/", "") || null,
        citedBy: w.cited_by_count ?? 0,
        venue: w.primary_location?.source?.display_name || null,
        venueId: w.primary_location?.source?.id?.replace("https://openalex.org/", "") || null,
        topic: w.primary_topic?.id?.replace("https://openalex.org/", "") || null,
        authorships: (w.authorships || []).map((a, i) => ({
          pos: i === 0 ? "first" : i === w.authorships.length - 1 ? "last" : "middle",
          id: a.author?.id?.replace("https://openalex.org/", "") || null,
          name: a.author?.display_name || null,
          orcid: a.author?.orcid?.replace("https://orcid.org/", "") || null,
          inst: (a.institutions || [])[0] ? {
            id: a.institutions[0].id?.replace("https://openalex.org/", ""),
            name: a.institutions[0].display_name,
            country: a.institutions[0].country_code,
            type: a.institutions[0].type,
          } : null,
        })),
      };
      writer.write(JSON.stringify(trim) + "\n");
      got++;
    }
    cursor = j.meta?.next_cursor;
    if (!cursor || j.results.length < PER_PAGE) break;
    await sleep(DELAY_MS);
  }
  return got;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const { topics } = JSON.parse(await fs.readFile(TOPICS_CFG, "utf8"));
  console.log(`API key: ${API_KEY ? "yes" : "no"}`);
  console.log(`${topics.length} topics × ${YEAR_END - YEAR_START + 1} years = ${topics.length * (YEAR_END - YEAR_START + 1)} crawl slots`);

  let totalWorks = 0;
  const started = Date.now();
  for (const t of topics) {
    const outPath = path.join(OUT_DIR, `${t.id}.jsonl`);
    try {
      const stat = await fs.stat(outPath);
      if (stat.size > 0) {
        const existing = await fs.readFile(outPath, "utf8");
        const existingCount = existing.split("\n").filter(Boolean).length;
        console.log(`[skip] ${t.id} ${t.name} → ${existingCount} works already fetched`);
        totalWorks += existingCount;
        continue;
      }
    } catch {}

    const writer = createWriteStream(outPath);
    let topicTotal = 0;
    for (let y = YEAR_START; y <= YEAR_END; y++) {
      const got = await crawlTopicYear(t.id, y, writer);
      topicTotal += got;
      console.log(`  ${t.id} ${y}: ${got} works (cum ${topicTotal})`);
    }
    await new Promise((r) => writer.end(r));
    totalWorks += topicTotal;
    const elapsed = Math.round((Date.now() - started) / 1000);
    console.log(`[done] ${t.id} ${t.name} → ${topicTotal} works (grand total ${totalWorks}, ${elapsed}s elapsed)`);
  }
  console.log(`\nAll done. ${totalWorks} works across all topics.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
