// For each researcher with an openAlexId, fetch top 20 works (by citation)
// from OpenAlex and store at src/data/publications.json.
//
// Resumable: reads existing file, skips already-fetched researchers, retries
// previous errors. Prioritizes PIs first.
//
// Env:
//   OPENALEX_API_KEY  — recommended ($1/day own budget, no IP sharing)
//   MAILTO            — contact email for polite pool (default: hello@geront.org)
//
// Usage:
//   OPENALEX_API_KEY=... node scripts/fetch-publications.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const IN_JSON = path.join(ROOT, "src/data/researchers-data.json");
const OUT_JSON = path.join(ROOT, "src/data/publications.json");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = process.env.MAILTO || "hello@geront.org";
const PER_PAGE = 20;
const DELAY_MS = API_KEY ? 150 : 400;
const MAX_RETRIES = 5;
const BACKOFF_MS = [2000, 5000, 15000, 30000, 60000];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function loadResearchers() {
  const data = JSON.parse(await fs.readFile(IN_JSON, "utf8"));
  // PIs first, then non-PIs — most profile views land on PIs.
  const withOa = data.filter((r) => r.openAlexId);
  withOa.sort((a, b) => {
    const pi = (b.isPI ? 1 : 0) - (a.isPI ? 1 : 0);
    if (pi) return pi;
    return (b.citedBy || 0) - (a.citedBy || 0);
  });
  return withOa.map((r) => ({ slug: r.slug, openAlexId: r.openAlexId, isPI: !!r.isPI }));
}

async function fetchWorks(authorId) {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("filter", `author.id:${authorId}`);
  url.searchParams.set("sort", "cited_by_count:desc");
  url.searchParams.set("per_page", String(PER_PAGE));
  url.searchParams.set("select", "id,title,publication_year,doi,cited_by_count,primary_location");
  url.searchParams.set("mailto", MAILTO);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const headers = { "User-Agent": `geront-pubs (mailto:${MAILTO})` };
    if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
    let res;
    try {
      res = await fetch(url, { headers });
    } catch (e) {
      if (attempt < MAX_RETRIES) {
        await sleep(BACKOFF_MS[attempt]);
        continue;
      }
      throw e;
    }
    if (res.ok) {
      const json = await res.json();
      return (json.results || []).map((w) => ({
        openAlexId: w.id?.replace("https://openalex.org/", "") || null,
        title: w.title || "Untitled",
        year: w.publication_year ?? null,
        doi: w.doi?.replace("https://doi.org/", "") || null,
        citedBy: w.cited_by_count ?? 0,
        venue: w.primary_location?.source?.display_name || null,
      }));
    }
    if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      continue;
    }
    const body = await res.text().catch(() => "");
    throw new Error(`OpenAlex ${res.status} for ${authorId}: ${body.slice(0, 120)}`);
  }
  throw new Error(`Retries exhausted for ${authorId}`);
}

async function main() {
  const researchers = await loadResearchers();
  console.log(`Loaded ${researchers.length} researchers with openAlexId`);
  console.log(`API key: ${API_KEY ? "yes (dedicated budget)" : "no (polite pool)"}`);

  let existing = {};
  try {
    existing = JSON.parse(await fs.readFile(OUT_JSON, "utf8"));
  } catch {}
  const doneCount = Object.values(existing).filter((e) => e.works?.length).length;
  const errCount = Object.values(existing).filter((e) => e.error).length;
  console.log(`Existing: ${doneCount} with works, ${errCount} with errors (will retry)`);

  let fetched = 0;
  let skipped = 0;
  let errors = 0;
  const startedAt = Date.now();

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
      if (fetched % 10 === 0 || works.length === 0) {
        const elapsed = (Date.now() - startedAt) / 1000;
        const rate = fetched / elapsed;
        const remaining = researchers.length - i - 1 - skipped;
        const eta = Math.round(remaining / rate / 60);
        process.stdout.write(
          `[${String(i + 1).padStart(4)}/${researchers.length}] ${r.slug.padEnd(40).slice(0, 40)} ${String(works.length).padStart(2)} works · ${rate.toFixed(1)}/s · ETA ${eta}m\n`
        );
      }
    } catch (e) {
      console.error(`  ERR ${r.slug}: ${e.message}`);
      existing[r.slug] = { error: e.message };
      errors++;
    }
    if ((i + 1) % 25 === 0) {
      await fs.writeFile(OUT_JSON, JSON.stringify(existing));
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(OUT_JSON, JSON.stringify(existing));
  console.log(`\nDone. fetched ${fetched}, skipped ${skipped}, errors ${errors}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
