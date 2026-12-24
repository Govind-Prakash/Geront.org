// Apply the S2b scope cut:
//   remove J Gerontology Series B (source S2735447094)
//   remove topic T12811 "Aging, Health and Disability"
//   remove topic T11265 "Aging and Gerontology Research"
//   keep topic T10397 Nutrition (biology-adjacent: sarcopenia, frailty)
//
// Steps:
//   1. Compute per-author kept paper count under the cut (journal ∪ topic
//      after excluding archived sources). Archive researchers whose count
//      drops to zero to src/data/archive/removed-*.json.
//   2. Rewrite researchers-data.json and researchers-extended.json with
//      removed entries excluded and surviving entries re-counted.
//   3. Move archived crawl JSONL files into scripts/archive/ so pipelines
//      ignore them going forward.
//   4. Also archive the researcher-time-scores.json (will be recomputed
//      afterwards by compute-time-windowed-scores.mjs).

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const JOURNAL_DIR = path.join(__dirname, "aging-works");
const TOPIC_DIR = path.join(__dirname, "aging-topic-works-global");
const ARCHIVE_JOURNAL = path.join(__dirname, "archive", "aging-works");
const ARCHIVE_TOPIC = path.join(__dirname, "archive", "aging-topic-works-global");
const RESEARCHERS_FEATURED = path.join(ROOT, "src/data/researchers-data.json");
const RESEARCHERS_EXTENDED = path.join(ROOT, "src/data/researchers-extended.json");
const DATA_ARCHIVE = path.join(ROOT, "src/data/archive");

const CUT_JOURNALS = ["S2735447094"];
const CUT_TOPICS = ["T12811", "T11265"];

async function loadCrawl(dir, excludedBases) {
  const perAuthor = new Map(); // authorId → Set<workId>
  const files = (await fs.readdir(dir)).filter(
    (f) => f.endsWith(".jsonl") && !excludedBases.includes(f.replace(".jsonl", ""))
  );
  for (const f of files) {
    const rl = readline.createInterface({
      input: createReadStream(path.join(dir, f)),
      crlfDelay: Infinity,
    });
    for await (const line of rl) {
      if (!line) continue;
      try {
        const w = JSON.parse(line);
        if (!w.id) continue;
        for (const a of w.authorships || []) {
          if (!a.id) continue;
          let s = perAuthor.get(a.id);
          if (!s) {
            s = new Set();
            perAuthor.set(a.id, s);
          }
          s.add(w.id);
        }
      } catch {}
    }
  }
  return perAuthor;
}

async function main() {
  // --- Phase 1: compute kept counts for every researcher ---
  console.log("Scanning kept journal crawl (excluding cuts)…");
  const journalKept = await loadCrawl(JOURNAL_DIR, CUT_JOURNALS);
  console.log(`  ${journalKept.size} author IDs seen`);

  console.log("Scanning kept topic crawl (excluding cuts)…");
  const topicKept = await loadCrawl(TOPIC_DIR, CUT_TOPICS);
  console.log(`  ${topicKept.size} author IDs seen`);

  function keptFor(authorId) {
    const union = new Set();
    const j = journalKept.get(authorId);
    const t = topicKept.get(authorId);
    if (j) for (const w of j) union.add(w);
    if (t) for (const w of t) union.add(w);
    return union.size;
  }

  // --- Phase 2: partition each researcher dataset ---
  async function partition(file, label) {
    const list = JSON.parse(await fs.readFile(file, "utf8"));
    const keep = [];
    const removed = [];
    let updated = 0;
    for (const r of list) {
      if (!r.openAlexId) {
        // Hand-curated entries without an OpenAlex ID — keep as-is.
        keep.push(r);
        continue;
      }
      const newCount = keptFor(r.openAlexId);
      if (newCount === 0) {
        removed.push(r);
        continue;
      }
      if (newCount !== r.agingPaperCount) {
        r.agingPaperCount = newCount;
        updated++;
      }
      keep.push(r);
    }
    console.log(
      `${label}: kept=${keep.length}, removed=${removed.length}, agingPaperCount updated on ${updated}`
    );
    return { keep, removed };
  }

  console.log("\nPartitioning Featured…");
  const f = await partition(RESEARCHERS_FEATURED, "Featured");
  console.log("Partitioning Extended…");
  const e = await partition(RESEARCHERS_EXTENDED, "Extended");

  // --- Phase 3: archive removed researchers ---
  await fs.mkdir(DATA_ARCHIVE, { recursive: true });
  const archiveMeta = {
    generatedAt: new Date().toISOString(),
    scenario: "S2b",
    cutJournals: CUT_JOURNALS,
    cutTopics: CUT_TOPICS,
    featuredRemoved: f.removed.length,
    extendedRemoved: e.removed.length,
    rationale:
      "Scope narrowed to biogerontology (biology of aging). Removed pure social, " +
      "clinical policy, and positive-psychology aging researchers whose entire footprint " +
      "was in the cut sources.",
  };
  await fs.writeFile(
    path.join(DATA_ARCHIVE, "scope-cut-s2b-meta.json"),
    JSON.stringify(archiveMeta, null, 2)
  );
  await fs.writeFile(
    path.join(DATA_ARCHIVE, "removed-featured-s2b.json"),
    JSON.stringify(f.removed)
  );
  await fs.writeFile(
    path.join(DATA_ARCHIVE, "removed-extended-s2b.json"),
    JSON.stringify(e.removed)
  );
  console.log(
    `\nArchived ${f.removed.length} Featured + ${e.removed.length} Extended removed researchers to ${DATA_ARCHIVE}/`
  );

  // --- Phase 4: write the kept researcher lists back ---
  await fs.writeFile(RESEARCHERS_FEATURED, JSON.stringify(f.keep));
  await fs.writeFile(RESEARCHERS_EXTENDED, JSON.stringify(e.keep));
  console.log("Wrote kept researcher lists back");

  // --- Phase 5: move archived crawl files ---
  for (const j of CUT_JOURNALS) {
    const src = path.join(JOURNAL_DIR, `${j}.jsonl`);
    const dst = path.join(ARCHIVE_JOURNAL, `${j}.jsonl`);
    await fs.rename(src, dst);
    console.log(`  moved ${src} → ${dst}`);
  }
  for (const t of CUT_TOPICS) {
    const src = path.join(TOPIC_DIR, `${t}.jsonl`);
    const dst = path.join(ARCHIVE_TOPIC, `${t}.jsonl`);
    await fs.rename(src, dst);
    console.log(`  moved ${src} → ${dst}`);
  }

  console.log("\nDone. Next steps:");
  console.log("  1. node scripts/recompute-aging-paper-count.mjs   # should be a no-op or confirm");
  console.log("  2. node scripts/compute-time-windowed-scores.mjs  # refresh 5y/2025 scores");
  console.log("  3. verify /rank, /researchers in dev");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
