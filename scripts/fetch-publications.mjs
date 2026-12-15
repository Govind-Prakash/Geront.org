// One-shot: for each researcher with an openAlexId, fetch top 20 works
// (by citation count) from OpenAlex and store at src/data/publications.json.
// Resumable: reads existing file, skips already-fetched researchers.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const IN_TS = path.join(ROOT, "src/data/researchers.ts");
const OUT_JSON = path.join(ROOT, "src/data/publications.json");

const MAILTO = "hello@geront.org";
const PER_PAGE = 20;
const DELAY_MS = 400;
const MAX_RETRIES = 4;
const BACKOFF_MS = [2000, 5000, 15000, 30000];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function loadEnrichedResearchers() {
  const src = await fs.readFile(IN_TS, "utf8");
  const regex = /\{\s*slug:\s*"([^"]+)".*?openAlexId:\s*"([^"]+)".*?\}/g;
  const out = [];
  for (const m of src.matchAll(regex)) {
    out.push({ slug: m[1], openAlexId: m[2] });
  }
  return out;
}

async function fetchWorks(authorId) {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("filter", `author.id:${authorId}`);
  url.searchParams.set("sort", "cited_by_count:desc");
  url.searchParams.set("per_page", String(PER_PAGE));
  url.searchParams.set("select", "id,title,publication_year,doi,cited_by_count,primary_location,host_venue");
  url.searchParams.set("mailto", MAILTO);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      headers: { "User-Agent": `geront-pubs (mailto:${MAILTO})` },
    });
    if (res.ok) {
      const json = await res.json();
      return (json.results || []).map((w) => ({
        openAlexId: w.id?.replace("https://openalex.org/", "") || null,
        title: w.title || "Untitled",
        year: w.publication_year ?? null,
        doi: w.doi?.replace("https://doi.org/", "") || null,
        citedBy: w.cited_by_count ?? 0,
        venue: w.primary_location?.source?.display_name || w.host_venue?.display_name || null,
      }));
    }
    if (res.status === 429 && attempt < MAX_RETRIES) {
      const wait = BACKOFF_MS[attempt];
      console.log(`  rate-limited, sleeping ${wait}ms...`);
      await sleep(wait);
      continue;
    }
    throw new Error(`OpenAlex ${res.status} for ${authorId}`);
  }
  throw new Error(`Retries exhausted for ${authorId}`);
}

async function main() {
  const researchers = await loadEnrichedResearchers();
  console.log(`Loaded ${researchers.length} enriched researchers`);

  let existing = {};
  try {
    existing = JSON.parse(await fs.readFile(OUT_JSON, "utf8"));
    const done = Object.keys(existing).length;
    console.log(`Resuming: ${done} already fetched`);
  } catch {}

  let fetched = 0;
  let skipped = 0;
  let errors = 0;

  for (let i = 0; i < researchers.length; i++) {
    const r = researchers[i];
    if (existing[r.slug]?.works?.length) {
      skipped++;
      continue;
    }
    try {
      const works = await fetchWorks(r.openAlexId);
      existing[r.slug] = { works };
      fetched++;
      process.stdout.write(
        `[${String(i + 1).padStart(3)}/${researchers.length}] ${r.slug.padEnd(35).slice(0, 35)} ${works.length} works\n`
      );
    } catch (e) {
      console.error(`  error ${r.slug}: ${e.message}`);
      existing[r.slug] = { error: e.message };
      errors++;
    }
    if ((i + 1) % 20 === 0) {
      await fs.writeFile(OUT_JSON, JSON.stringify(existing, null, 2));
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(OUT_JSON, JSON.stringify(existing, null, 2));
  console.log(`\nSummary: fetched ${fetched}, skipped ${skipped}, errors ${errors}`);
  console.log(`Wrote ${OUT_JSON}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
