// Crawl OpenAlex for all works in dedicated aging journals (2015-2025).
// Writes one JSONL file per journal so we can resume if interrupted.
//
// Env:
//   OPENALEX_API_KEY  — recommended ($1/day free, own budget, no IP sharing)
//   MAILTO            — fallback polite-pool identifier
//
// Usage:
//   OPENALEX_API_KEY=... node scripts/crawl-aging-works.mjs
//
// Resumable: reads existing scripts/aging-works/<source-id>.jsonl, skips
// completed journals.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SOURCES = path.join(__dirname, "openalex-sources.json");
const OUT_DIR = path.join(__dirname, "aging-works");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = process.env.MAILTO || "hello@geront.org";
const YEAR_START = 2015;
const YEAR_END = 2025;
const PER_PAGE = 200;
const DELAY_MS = API_KEY ? 200 : 600;
const MAX_RETRIES = 4;
const BACKOFF_MS = [2000, 5000, 15000, 30000];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchPage(url, attempt = 0) {
  const headers = {
    "User-Agent": `geront-crawler (mailto:${MAILTO})`,
  };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;

  const res = await fetch(url, { headers });
  if (res.ok) return res.json();
  if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
    const wait = BACKOFF_MS[attempt];
    console.log(`  ${res.status}, sleep ${wait}ms…`);
    await sleep(wait);
    return fetchPage(url, attempt + 1);
  }
  const body = await res.text();
  throw new Error(`OpenAlex ${res.status}: ${body.slice(0, 200)}`);
}

async function crawlSource(src) {
  const outPath = path.join(OUT_DIR, `${src.id}.jsonl`);

  // Resume check
  try {
    const existing = await fs.readFile(outPath, "utf8");
    const lines = existing.split("\n").filter(Boolean).length;
    if (lines > 0) {
      console.log(`[skip] ${src.name}: already have ${lines} works`);
      return { skipped: true, count: lines };
    }
  } catch {}

  console.log(`[fetch] ${src.name} (${src.id})…`);

  let cursor = "*";
  let total = 0;
  let count = 0;
  const lines = [];

  while (true) {
    const url = new URL("https://api.openalex.org/works");
    url.searchParams.set(
      "filter",
      `primary_location.source.id:${src.id},publication_year:${YEAR_START}-${YEAR_END}`
    );
    url.searchParams.set(
      "select",
      "id,doi,title,publication_year,cited_by_count,authorships,primary_topic,topics"
    );
    url.searchParams.set("per_page", String(PER_PAGE));
    url.searchParams.set("cursor", cursor);
    url.searchParams.set("mailto", MAILTO);

    const data = await fetchPage(url.toString());
    total = data.meta?.count ?? total;
    const results = data.results || [];

    for (const w of results) {
      // Trim authorships to the fields we need
      const authorships = (w.authorships || []).map((a, i) => ({
        pos:
          i === 0
            ? "first"
            : i === (w.authorships?.length || 0) - 1
            ? "last"
            : "middle",
        name: a.author?.display_name || null,
        id: a.author?.id?.replace("https://openalex.org/", "") || null,
        orcid: a.author?.orcid?.replace("https://orcid.org/", "") || null,
        institutions: (a.institutions || []).map((i) => ({
          id: i.id?.replace("https://openalex.org/", "") || null,
          name: i.display_name || null,
          country: i.country_code || null,
        })),
      }));

      lines.push(
        JSON.stringify({
          id: w.id?.replace("https://openalex.org/", "") || null,
          doi: w.doi?.replace("https://doi.org/", "") || null,
          title: w.title,
          year: w.publication_year,
          citedBy: w.cited_by_count,
          authorships,
          topic: w.primary_topic?.display_name || null,
        })
      );
      count++;
    }

    process.stdout.write(
      `  ${count}/${total} (${Math.round((count / total) * 100)}%)\r`
    );

    cursor = data.meta?.next_cursor;
    if (!cursor) break;

    // Checkpoint every 10 pages
    if (count % (PER_PAGE * 10) === 0) {
      await fs.writeFile(outPath, lines.join("\n") + "\n");
    }

    await sleep(DELAY_MS);
  }

  await fs.writeFile(outPath, lines.join("\n") + "\n");
  console.log(`  ✓ ${src.name}: ${count} works`);
  return { skipped: false, count };
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const sources = JSON.parse(await fs.readFile(SOURCES, "utf8"));

  console.log(
    `Mode: ${API_KEY ? "WITH api key" : "SHARED POOL (slower, may hit daily budget)"}`
  );
  console.log(`Sources: ${sources.length} journals`);
  console.log(`Years: ${YEAR_START}-${YEAR_END}\n`);

  let grandTotal = 0;
  for (const src of sources) {
    const { count } = await crawlSource(src);
    grandTotal += count;
  }
  console.log(`\nTotal works across all journals: ${grandTotal}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
