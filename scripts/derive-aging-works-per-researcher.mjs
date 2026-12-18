// For each researcher with openAlexId, derive their aging papers from the
// pre-crawled scripts/aging-works/*.jsonl (13 aging journals, 2015-2025).
//
// Writes { agingWorks: [...], agingTotal: N } into src/data/publications.json
// alongside the existing { works: [...] } (top-cited across all topics).
//
// Caps at 50 papers per researcher; agingTotal captures the real count so
// the UI can show "+N more on OpenAlex".

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WORKS_DIR = path.join(__dirname, "aging-works");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const PUBS = path.join(ROOT, "src/data/publications.json");
const PER_RESEARCHER_CAP = 50;

async function main() {
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const bySlug = new Map();
  for (const r of researchers) {
    if (r.openAlexId) bySlug.set(r.openAlexId, r.slug);
  }
  console.log(`${bySlug.size} researchers with openAlexId`);

  // slug -> array of { openAlexId, title, year, doi, citedBy, venue }
  const byAuthor = new Map();

  const files = (await fs.readdir(WORKS_DIR)).filter((f) => f.endsWith(".jsonl"));
  let totalWorks = 0;
  for (const file of files) {
    const rl = readline.createInterface({
      input: createReadStream(path.join(WORKS_DIR, file)),
      crlfDelay: Infinity,
    });
    for await (const line of rl) {
      if (!line) continue;
      const w = JSON.parse(line);
      totalWorks++;
      for (const a of w.authorships || []) {
        const slug = bySlug.get(a.id);
        if (!slug) continue;
        let arr = byAuthor.get(slug);
        if (!arr) {
          arr = [];
          byAuthor.set(slug, arr);
        }
        arr.push({
          openAlexId: w.id || null,
          title: w.title || "Untitled",
          year: w.year ?? null,
          doi: w.doi || null,
          citedBy: w.citedBy ?? 0,
          venue: file.replace(".jsonl", ""), // source id; good enough for now
        });
      }
    }
    console.log(`  processed ${file}`);
  }
  console.log(`scanned ${totalWorks} works, matched ${byAuthor.size} researchers`);

  // Load existing publications.json and merge
  let pubs = {};
  try {
    pubs = JSON.parse(await fs.readFile(PUBS, "utf8"));
  } catch {}

  let withAging = 0;
  let cappedCount = 0;
  for (const [slug, works] of byAuthor) {
    works.sort((a, b) => (b.citedBy || 0) - (a.citedBy || 0));
    const agingTotal = works.length;
    const capped = works.slice(0, PER_RESEARCHER_CAP);
    if (agingTotal > PER_RESEARCHER_CAP) cappedCount++;
    const existing = pubs[slug] || {};
    pubs[slug] = { ...existing, agingWorks: capped, agingTotal };
    withAging++;
  }

  await fs.writeFile(PUBS, JSON.stringify(pubs));

  console.log(`\nDone.`);
  console.log(`  researchers with aging papers: ${withAging}`);
  console.log(`  capped at ${PER_RESEARCHER_CAP}: ${cappedCount}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
