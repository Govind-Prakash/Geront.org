// For each researcher with openAlexId, compute time-windowed citation
// sums over aging-scoped papers (journal crawl ∪ topic crawl, deduped
// by OpenAlex work ID).
//
// Outputs:
//   score5y   — sum of per-paper citedBy for papers with year in [2021, 2025]
//   paperCount5y — count of unique papers in that window
//   score2025 — same for year == 2025 only
//   paperCount2025 — count of unique papers in 2025
//
// Writes src/data/researcher-time-scores.json keyed by slug:
//   { "cynthia-kenyon": { score5y, paperCount5y, score2025, paperCount2025 }, ... }

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const JOURNAL_DIR = path.join(__dirname, "aging-works");
const TOPIC_DIR = path.join(__dirname, "aging-topic-works-global");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const OUT = path.join(ROOT, "src/data/researcher-time-scores.json");

const WINDOW_5Y = [2021, 2025];
const YEAR_SINGLE = 2025;

async function walkJsonl(dir, onWork) {
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".jsonl"));
  let count = 0;
  for (const f of files) {
    const rl = readline.createInterface({
      input: createReadStream(path.join(dir, f)),
      crlfDelay: Infinity,
    });
    for await (const line of rl) {
      if (!line) continue;
      try {
        onWork(JSON.parse(line));
        count++;
      } catch {}
    }
  }
  return { files: files.length, works: count };
}

async function main() {
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const bySlug = new Map();
  for (const r of researchers) {
    if (r.openAlexId) bySlug.set(r.openAlexId, r.slug);
  }
  console.log(`${researchers.length} researchers, ${bySlug.size} with openAlexId`);

  // Per author ID: map<workId, { year, citedBy }> so dedupe is exact
  const perAuthor = new Map();
  for (const id of bySlug.keys()) perAuthor.set(id, new Map());

  const absorb = (w) => {
    if (!w.id || w.year == null) return;
    for (const a of w.authorships || []) {
      if (!a.id) continue;
      const bucket = perAuthor.get(a.id);
      if (!bucket) continue;
      // Don't double-count: first seen wins (both crawls carry same citedBy anyway).
      if (!bucket.has(w.id)) {
        bucket.set(w.id, { year: w.year, citedBy: w.citedBy ?? 0 });
      }
    }
  };

  console.log("Scanning journal crawl…");
  const j = await walkJsonl(JOURNAL_DIR, absorb);
  console.log(`  ${j.files} files, ${j.works} works`);

  console.log("Scanning topic crawl…");
  const t = await walkJsonl(TOPIC_DIR, absorb);
  console.log(`  ${t.files} files, ${t.works} works`);

  const out = {};
  let nonzero5y = 0;
  let nonzero2025 = 0;
  for (const [authorId, slug] of bySlug) {
    const papers = perAuthor.get(authorId);
    let score5y = 0,
      pc5y = 0,
      score2025 = 0,
      pc2025 = 0;
    for (const { year, citedBy } of papers.values()) {
      if (year >= WINDOW_5Y[0] && year <= WINDOW_5Y[1]) {
        score5y += citedBy;
        pc5y += 1;
      }
      if (year === YEAR_SINGLE) {
        score2025 += citedBy;
        pc2025 += 1;
      }
    }
    out[slug] = {
      score5y,
      paperCount5y: pc5y,
      score2025,
      paperCount2025: pc2025,
    };
    if (score5y > 0) nonzero5y++;
    if (score2025 > 0) nonzero2025++;
  }

  console.log(`\nResearchers with score5y > 0:   ${nonzero5y}`);
  console.log(`Researchers with score2025 > 0: ${nonzero2025}`);

  // Spot check
  const spot = [
    "luigi-ferrucci",
    "guido-kroemer",
    "steve-horvath",
    "david-sinclair",
    "cynthia-kenyon",
    "arnab-mukhopadhyay",
    "michael-klutstein",
    "joao-pedro-magalhaes",
  ];
  console.log("\nSpot-check:");
  for (const slug of spot) {
    const r = researchers.find((x) => x.slug === slug);
    const c = out[slug];
    if (!r || !c) continue;
    console.log(
      `  ${r.name.padEnd(28)} 5y=${String(c.score5y).padStart(7)} (${String(c.paperCount5y).padStart(3)} papers) · 2025=${String(c.score2025).padStart(5)} (${String(c.paperCount2025).padStart(2)} papers)`
    );
  }

  await fs.writeFile(OUT, JSON.stringify(out));
  console.log(`\nWrote ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
