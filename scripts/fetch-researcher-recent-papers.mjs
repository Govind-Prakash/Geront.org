// Supplementary fetcher: adds top-5 MOST RECENT papers (by publication date)
// to each researcher's existing abstract cache file. Run AFTER
// fetch-researcher-abstracts.mjs completes.
//
// Mixed sampling (10 cited + 5 recent) catches field-switchers whose
// top-cited papers reflect their old field while recent papers reflect
// a newer focus.
//
// Merges into the existing papers array, deduped by OpenAlex ID.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const DIR = path.join(__dirname, "researcher-abstracts");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = "govind7x@gmail.com";
const DELAY_MS = API_KEY ? 50 : 300;
const RECENT_PAPERS = 5;
const MAX_RETRIES = 4;
const BACKOFF_MS = [1000, 3000, 10000, 30000];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function decodeAbstract(inv) {
  if (!inv || typeof inv !== "object") return null;
  const pos = [];
  for (const [w, idx] of Object.entries(inv)) for (const i of idx) pos.push([i, w]);
  pos.sort((a, b) => a[0] - b[0]);
  return pos.map((p) => p[1]).join(" ");
}

async function fetchRecent(authorId, attempt = 0) {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("filter", `author.id:${authorId}`);
  url.searchParams.set("sort", "publication_date:desc");
  url.searchParams.set("per_page", String(RECENT_PAPERS));
  url.searchParams.set("select", "id,title,publication_year,cited_by_count,abstract_inverted_index,primary_location");
  url.searchParams.set("mailto", MAILTO);
  if (API_KEY) url.searchParams.set("api_key", API_KEY);
  const headers = { "User-Agent": `geront-recent-fetch (mailto:${MAILTO})` };
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 30000);
  try {
    const r = await fetch(url, { headers, signal: controller.signal });
    clearTimeout(tid);
    if ((r.status === 429 || r.status === 503) && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchRecent(authorId, attempt + 1);
    }
    if (!r.ok) return null;
    const j = await r.json();
    return (j.results || []).map((w) => ({
      id: String(w.id || "").replace("https://openalex.org/", ""),
      title: w.title,
      year: w.publication_year,
      cites: w.cited_by_count,
      venue: w.primary_location?.source?.display_name ?? null,
      abstract: decodeAbstract(w.abstract_inverted_index),
      source: "recent",
    }));
  } catch {
    clearTimeout(tid);
    if (attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchRecent(authorId, attempt + 1);
    }
    return null;
  }
}

async function main() {
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  console.log(`${researchers.length} researchers total`);

  let done = 0, skipped = 0, missed = 0, noFile = 0;

  for (let i = 0; i < researchers.length; i++) {
    const r = researchers[i];
    if (!r.openAlexId) continue;
    const file = path.join(DIR, `${r.slug}.json`);
    let data;
    try {
      data = JSON.parse(await fs.readFile(file, "utf8"));
    } catch {
      noFile++;
      continue;
    }
    // Skip if we've already merged recent papers (flagged via source field)
    if (data.papers?.some((p) => p.source === "recent")) {
      skipped++;
      continue;
    }
    const recent = await fetchRecent(r.openAlexId);
    if (!recent) { missed++; continue; }
    // Merge, dedupe by id
    const seen = new Set((data.papers || []).map((p) => p.id));
    const merged = [...(data.papers || [])];
    for (const p of recent) {
      if (!seen.has(p.id)) {
        merged.push(p);
        seen.add(p.id);
      }
    }
    data.papers = merged;
    await fs.writeFile(file, JSON.stringify(data));
    done++;
    if (done % 100 === 0) {
      console.log(`  [${i + 1}/${researchers.length}] done=${done} skipped=${skipped} missed=${missed} no-file=${noFile}`);
    }
    await sleep(DELAY_MS);
  }

  console.log("\nSupplementary fetch complete.");
  console.log(`  done:    ${done}`);
  console.log(`  skipped: ${skipped}`);
  console.log(`  missed:  ${missed}`);
  console.log(`  no-file: ${noFile}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
