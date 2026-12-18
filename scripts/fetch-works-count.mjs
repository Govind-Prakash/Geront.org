// For each researcher with openAlexId, fetch total works_count from
// OpenAlex /authors/{id} and merge as totalWorks into researchers-data.json.
//
// Resumable: skips researchers that already have totalWorks.
//
// Env: OPENALEX_API_KEY, MAILTO
// Usage: OPENALEX_API_KEY=... node scripts/fetch-works-count.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA = path.join(ROOT, "src/data/researchers-data.json");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = process.env.MAILTO || "hello@geront.org";
const DELAY_MS = API_KEY ? 100 : 400;
const MAX_RETRIES = 5;
const BACKOFF_MS = [2000, 5000, 15000, 30000, 60000];

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchAuthor(authorId) {
  const url = new URL(`https://api.openalex.org/authors/${authorId}`);
  url.searchParams.set("select", "works_count,cited_by_count");
  url.searchParams.set("mailto", MAILTO);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const headers = { "User-Agent": `geront-authors (mailto:${MAILTO})` };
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
      const j = await res.json();
      return { worksCount: j.works_count ?? null, citedBy: j.cited_by_count ?? null };
    }
    if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      continue;
    }
    throw new Error(`OpenAlex ${res.status} for ${authorId}`);
  }
  throw new Error(`Retries exhausted for ${authorId}`);
}

async function mergeSave(researchers) {
  // Re-read file; merge only the fields THIS script owns (totalWorks, citedBy
  // for topic-discovered). Leaves everything else untouched.
  const current = JSON.parse(await fs.readFile(DATA, "utf8"));
  const bySlug = new Map(current.map((r) => [r.slug, r]));
  for (const r of researchers) {
    const cur = bySlug.get(r.slug);
    if (!cur) continue;
    if (typeof r.totalWorks === "number") cur.totalWorks = r.totalWorks;
    if (r.piPromotedBy === "topic-discovery" && typeof r.citedBy === "number") {
      cur.citedBy = r.citedBy;
    }
  }
  await fs.writeFile(DATA, JSON.stringify(current));
}

async function main() {
  const researchers = JSON.parse(await fs.readFile(DATA, "utf8"));
  const todo = researchers.filter(
    (r) => r.openAlexId && typeof r.totalWorks !== "number"
  );
  console.log(`${researchers.length} researchers, ${todo.length} need fetching`);
  console.log(`API key: ${API_KEY ? "yes" : "no (polite pool)"}`);

  let fetched = 0;
  let errors = 0;
  const startedAt = Date.now();

  for (let i = 0; i < todo.length; i++) {
    const r = todo[i];
    try {
      const { worksCount, citedBy } = await fetchAuthor(r.openAlexId);
      r.totalWorks = worksCount;
      // For topic-discovered researchers, the existing citedBy is a sum of
      // aging-topic citations only (misleading). Overwrite with real total.
      if (r.piPromotedBy === "topic-discovery" && typeof citedBy === "number") {
        r.citedBy = citedBy;
      }
      fetched++;
      if (fetched % 50 === 0) {
        const elapsed = (Date.now() - startedAt) / 1000;
        const rate = fetched / elapsed;
        const eta = Math.round((todo.length - i - 1) / rate / 60);
        console.log(
          `[${String(i + 1).padStart(4)}/${todo.length}] ${r.slug.padEnd(40).slice(0, 40)} ${worksCount} works · ${rate.toFixed(1)}/s · ETA ${eta}m`
        );
      }
    } catch (e) {
      console.error(`  ERR ${r.slug}: ${e.message}`);
      errors++;
    }
    if ((i + 1) % 100 === 0) {
      // Merge-safe save: re-read file so any fields set by other scripts
      // (derive-institution-and-focus etc.) aren't clobbered.
      await mergeSave(researchers);
    }
    await sleep(DELAY_MS);
  }

  await mergeSave(researchers);
  console.log(`\nDone. fetched ${fetched}, errors ${errors}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
