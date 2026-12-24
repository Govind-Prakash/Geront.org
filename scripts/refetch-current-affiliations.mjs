// Refetch OpenAlex current affiliations (last_known_institutions) for
// every researcher with an openAlexId. Replaces our paper-derived
// institutionId with OpenAlex's canonical "where are they now" signal
// and stores the full list so multi-affiliation researchers
// (joint appointments, dual-lab PIs) match correctly in co-researcher
// overlap searches.
//
// Writes:
//   src/data/researchers-data.json  — institutionIds[] + institutionNames[]
//                                     added; institutionId/Name become [0].
//
// Resumable: every PROGRESS_INTERVAL writes, flushes the file. Ctrl-C
// safe. Skips researchers already carrying institutionIds[] on re-run.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/researchers-data.json");

const MAILTO = process.env.MAILTO || "hello@geront.org";
const API_KEY = process.env.OPENALEX_API_KEY || "";
const DELAY_MS = API_KEY ? 50 : 120;
const MAX_RETRIES = 4;
const BACKOFF_MS = [2000, 5000, 15000, 30000];
const PROGRESS_INTERVAL = 100; // flush to disk every N updates
const START_FROM = process.env.START_FROM ? Number(process.env.START_FROM) : 0;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchAuthor(id, attempt = 0) {
  const url = `https://api.openalex.org/authors/${id}?mailto=${MAILTO}`;
  const headers = { "User-Agent": `geront-refetch (mailto:${MAILTO})` };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  let res;
  try {
    res = await fetch(url, { headers });
  } catch (e) {
    if (attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchAuthor(id, attempt + 1);
    }
    throw e;
  }
  if (res.status === 404) return null;
  if ((res.status === 429 || res.status === 503) && attempt < MAX_RETRIES) {
    await sleep(BACKOFF_MS[attempt]);
    return fetchAuthor(id, attempt + 1);
  }
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`OpenAlex ${res.status} for ${id}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function main() {
  const list = JSON.parse(await fs.readFile(FILE, "utf8"));
  const total = list.length;
  console.log(`${total} researchers total`);

  let updated = 0;
  let skipped = 0;
  let missingAuthor = 0;
  let noLKI = 0;
  let errors = 0;

  const writeBack = async () => {
    await fs.writeFile(FILE, JSON.stringify(list));
  };

  for (let i = START_FROM; i < list.length; i++) {
    const r = list[i];
    if (!r.openAlexId) continue;
    // Resume: skip if we already have institutionIds (array) stored
    if (Array.isArray(r.institutionIds) && r.institutionIds.length > 0) {
      skipped++;
      continue;
    }

    try {
      const author = await fetchAuthor(r.openAlexId);
      if (!author) {
        missingAuthor++;
        continue;
      }
      const lki = author.last_known_institutions || [];
      if (lki.length === 0) {
        noLKI++;
        // Clear stale institution so it doesn't mislead
        r.institutionIds = [];
        r.institutionNames = [];
        continue;
      }
      const ids = lki.map((x) =>
        String(x.id || "").replace("https://openalex.org/", "")
      );
      const names = lki.map((x) => x.display_name || "");
      r.institutionIds = ids;
      r.institutionNames = names;
      // Back-compat: institutionId/Name reflect the first (OpenAlex-primary)
      r.institutionId = ids[0];
      r.institutionName = names[0];
      updated++;
    } catch (e) {
      errors++;
      console.error(`  [err] ${r.slug}: ${e.message}`);
    }

    if ((updated + errors) % PROGRESS_INTERVAL === 0 && updated + errors > 0) {
      await writeBack();
      console.log(
        `  [${i + 1}/${total}] updated=${updated} skipped=${skipped} missing=${missingAuthor} no-LKI=${noLKI} err=${errors}`
      );
    }

    await sleep(DELAY_MS);
  }

  await writeBack();
  console.log(`\nDone.`);
  console.log(`  updated:        ${updated}`);
  console.log(`  skipped (existing institutionIds): ${skipped}`);
  console.log(`  OpenAlex 404:   ${missingAuthor}`);
  console.log(`  no-LKI:         ${noLKI}`);
  console.log(`  errors:         ${errors}`);
  console.log(`  total records:  ${total}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
