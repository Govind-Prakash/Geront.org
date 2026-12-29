// Fetch top-N papers + abstracts per Featured researcher from OpenAlex.
// Writes scripts/researcher-abstracts/<slug>.json so the LLM classifier
// (next script) can re-run cheaply.
//
// OpenAlex abstracts come as an "abstract_inverted_index" — a word→positions
// map. We decode back to plain text.
//
// Resumable: skips researchers already cached. Rate-limited for polite pool
// (or paid pool if OPENALEX_API_KEY set).

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const OUT_DIR = path.join(__dirname, "researcher-abstracts");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = "govind7x@gmail.com";
const DELAY_MS = API_KEY ? 50 : 300;
const PAPERS_PER_RESEARCHER = 10;
const MAX_RETRIES = 4;
const BACKOFF_MS = [1000, 3000, 10000, 30000];

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function decodeAbstract(inv) {
  if (!inv || typeof inv !== "object") return null;
  const positions = [];
  for (const [word, idx] of Object.entries(inv)) {
    for (const i of idx) positions.push([i, word]);
  }
  positions.sort((a, b) => a[0] - b[0]);
  return positions.map((p) => p[1]).join(" ");
}

async function fetchTopPapers(authorId, attempt = 0) {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("filter", `author.id:${authorId}`);
  url.searchParams.set("sort", "cited_by_count:desc");
  url.searchParams.set("per_page", String(PAPERS_PER_RESEARCHER));
  url.searchParams.set("select", "id,title,publication_year,cited_by_count,abstract_inverted_index,primary_location");
  url.searchParams.set("mailto", MAILTO);
  const headers = { "User-Agent": `geront-abstract-fetch (mailto:${MAILTO})` };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  try {
    const r = await fetch(url, { headers });
    if ((r.status === 429 || r.status === 503) && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchTopPapers(authorId, attempt + 1);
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
    }));
  } catch (e) {
    if (attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      return fetchTopPapers(authorId, attempt + 1);
    }
    return null;
  }
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  console.log(`${researchers.length} researchers total`);

  let fetched = 0;
  let skipped = 0;
  let missed = 0;
  let noId = 0;

  for (let i = 0; i < researchers.length; i++) {
    const r = researchers[i];
    if (!r.openAlexId) { noId++; continue; }
    const file = path.join(OUT_DIR, `${r.slug}.json`);
    try {
      await fs.stat(file);
      skipped++;
      continue;
    } catch {}
    const papers = await fetchTopPapers(r.openAlexId);
    if (!papers) { missed++; continue; }
    await fs.writeFile(file, JSON.stringify({ slug: r.slug, name: r.name, papers }));
    fetched++;
    if (fetched % 100 === 0) {
      console.log(`  [${i + 1}/${researchers.length}] fetched=${fetched} skipped=${skipped} missed=${missed}`);
    }
    await sleep(DELAY_MS);
  }

  console.log("\nDone.");
  console.log(`  fetched:  ${fetched}`);
  console.log(`  skipped:  ${skipped} (already cached)`);
  console.log(`  missed:   ${missed} (API error)`);
  console.log(`  no-id:    ${noId} (hand-curated, no openAlexId)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
