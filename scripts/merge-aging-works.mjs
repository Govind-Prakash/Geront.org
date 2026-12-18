// Union per-researcher venue-based aging papers (from scripts/aging-works/*.jsonl)
// with topic-based aging papers (from scripts/aging-works-by-topic/<slug>.json).
// Dedupe by openAlexId (fall back to DOI, then title+year).
//
// Writes merged list into src/data/publications.json under agingWorks (capped
// at 100 per researcher), with agingTotal = true pre-cap total.
//
// Usage: node scripts/merge-aging-works.mjs

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WORKS_VENUE = path.join(__dirname, "aging-works");
const WORKS_TOPIC = path.join(__dirname, "aging-works-by-topic");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const PUBS = path.join(ROOT, "src/data/publications.json");
const PER_RESEARCHER_CAP = 100;

function workKey(w) {
  return (
    w.openAlexId ||
    (w.doi ? `doi:${w.doi.toLowerCase()}` : null) ||
    `title:${(w.title || "").toLowerCase().slice(0, 100)}|${w.year || "?"}`
  );
}

async function main() {
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const bySlug = new Map();
  const byOa = new Map();
  for (const r of researchers) {
    if (r.openAlexId) {
      bySlug.set(r.openAlexId, r.slug);
      byOa.set(r.slug, r.openAlexId);
    }
  }

  // Build venue-based works per slug by scanning all JSONL files.
  const perSlug = new Map(); // slug -> Map<key, work>
  const addWork = (slug, w) => {
    let m = perSlug.get(slug);
    if (!m) {
      m = new Map();
      perSlug.set(slug, m);
    }
    const k = workKey(w);
    if (!k) return;
    // Prefer entry with higher citedBy (keeps the most up-to-date citation).
    const existing = m.get(k);
    if (!existing || (w.citedBy || 0) > (existing.citedBy || 0)) m.set(k, w);
  };

  console.log("Scanning venue-based aging works…");
  for (const file of (await fs.readdir(WORKS_VENUE)).filter((f) => f.endsWith(".jsonl"))) {
    const rl = readline.createInterface({
      input: createReadStream(path.join(WORKS_VENUE, file)),
      crlfDelay: Infinity,
    });
    for await (const line of rl) {
      if (!line) continue;
      const w = JSON.parse(line);
      const normalized = {
        openAlexId: w.id || null,
        title: w.title || "Untitled",
        year: w.year ?? null,
        doi: w.doi || null,
        citedBy: w.citedBy ?? 0,
        venue: null,
        source: "venue",
      };
      for (const a of w.authorships || []) {
        const slug = bySlug.get(a.id);
        if (slug) addWork(slug, normalized);
      }
    }
  }
  console.log(`  researchers with venue-based works: ${perSlug.size}`);

  // Add topic-based works.
  console.log("Scanning topic-based aging works…");
  const topicFiles = await fs.readdir(WORKS_TOPIC).catch(() => []);
  let topicResearcherCount = 0;
  for (const f of topicFiles) {
    if (!f.endsWith(".json")) continue;
    const slug = f.replace(/\.json$/, "");
    const arr = JSON.parse(await fs.readFile(path.join(WORKS_TOPIC, f), "utf8"));
    if (!arr.length) continue;
    topicResearcherCount++;
    for (const w of arr) {
      addWork(slug, { ...w, source: "topic" });
    }
  }
  console.log(`  researchers with topic-based works: ${topicResearcherCount}`);

  // Load existing pubs and overwrite agingWorks/agingTotal.
  let pubs = {};
  try {
    pubs = JSON.parse(await fs.readFile(PUBS, "utf8"));
  } catch {}

  let totalResearchers = 0;
  let totalWorks = 0;
  let cappedCount = 0;
  for (const [slug, workMap] of perSlug) {
    const works = [...workMap.values()];
    works.sort((a, b) => (b.citedBy || 0) - (a.citedBy || 0));
    const agingTotal = works.length;
    const capped = works.slice(0, PER_RESEARCHER_CAP);
    if (agingTotal > PER_RESEARCHER_CAP) cappedCount++;
    const existing = pubs[slug] || {};
    pubs[slug] = { ...existing, agingWorks: capped, agingTotal };
    totalResearchers++;
    totalWorks += agingTotal;
  }

  await fs.writeFile(PUBS, JSON.stringify(pubs));

  console.log(`\nDone.`);
  console.log(`  researchers with aging papers: ${totalResearchers}`);
  console.log(`  total aging works (pre-cap sum): ${totalWorks.toLocaleString()}`);
  console.log(`  avg per researcher: ${(totalWorks / totalResearchers).toFixed(1)}`);
  console.log(`  researchers capped at ${PER_RESEARCHER_CAP}: ${cappedCount}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
