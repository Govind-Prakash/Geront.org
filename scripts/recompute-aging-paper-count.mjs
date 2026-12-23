// Recompute agingPaperCount per researcher by merging:
//   (a) journal crawl → scripts/aging-works/*.jsonl         (13 aging journals)
//   (b) topic  crawl → scripts/aging-topic-works-global/*  (7 aging topics, global)
//
// Dedupe by OpenAlex work ID across both sources. Write corrected
// agingPaperCount back into src/data/researchers-data.json for every
// researcher with an openAlexId.
//
// Also writes scripts/aging-paper-count-report.json with the breakdown
// (journal-only / topic-only / both) so the fix is auditable.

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
const REPORT = path.join(__dirname, "aging-paper-count-report.json");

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
  const authorIds = new Set(
    researchers.filter((r) => r.openAlexId).map((r) => r.openAlexId)
  );
  console.log(
    `${researchers.length} researchers, ${authorIds.size} with openAlexId`
  );

  // authorId → { journal: Set<workId>, topic: Set<workId> }
  const perAuthor = new Map();
  for (const id of authorIds) {
    perAuthor.set(id, { journal: new Set(), topic: new Set() });
  }

  console.log("Scanning journal crawl…");
  const j = await walkJsonl(JOURNAL_DIR, (w) => {
    if (!w.id) return;
    for (const a of w.authorships || []) {
      if (!a.id) continue;
      const bucket = perAuthor.get(a.id);
      if (bucket) bucket.journal.add(w.id);
    }
  });
  console.log(`  ${j.files} files, ${j.works} works`);

  console.log("Scanning topic crawl…");
  const t = await walkJsonl(TOPIC_DIR, (w) => {
    if (!w.id) return;
    for (const a of w.authorships || []) {
      if (!a.id) continue;
      const bucket = perAuthor.get(a.id);
      if (bucket) bucket.topic.add(w.id);
    }
  });
  console.log(`  ${t.files} files, ${t.works} works`);

  // Compute merged counts
  const counts = {};
  let totalJournal = 0;
  let totalTopic = 0;
  let totalBoth = 0;
  for (const [id, b] of perAuthor) {
    const merged = new Set([...b.journal, ...b.topic]);
    const journalOnly = [...b.journal].filter((w) => !b.topic.has(w)).length;
    const topicOnly = [...b.topic].filter((w) => !b.journal.has(w)).length;
    const both = [...b.journal].filter((w) => b.topic.has(w)).length;
    counts[id] = {
      agingPaperCount: merged.size,
      journalPapers: b.journal.size,
      topicPapers: b.topic.size,
      overlap: both,
    };
    totalJournal += journalOnly;
    totalTopic += topicOnly;
    totalBoth += both;
  }
  console.log(
    `Aggregate: journal-only=${totalJournal}, topic-only=${totalTopic}, both=${totalBoth}`
  );

  // Update researchers-data.json
  let updated = 0;
  let unchanged = 0;
  let zero = 0;
  let wasUndefined = 0;
  const gainedByMerge = [];
  for (const r of researchers) {
    if (!r.openAlexId) continue;
    const c = counts[r.openAlexId];
    if (!c) {
      zero++;
      continue;
    }
    const before = r.agingPaperCount;
    r.agingPaperCount = c.agingPaperCount;
    if (before === undefined) wasUndefined++;
    if (before === c.agingPaperCount) unchanged++;
    else updated++;
    if ((before ?? 0) < 5 && c.agingPaperCount >= 5) {
      gainedByMerge.push({
        slug: r.slug,
        name: r.name,
        before: before ?? null,
        after: c.agingPaperCount,
        journalPapers: c.journalPapers,
        topicPapers: c.topicPapers,
      });
    }
  }

  console.log(`\nUpdated: ${updated}, unchanged: ${unchanged}, no-paper-matched: ${zero}, was-undefined: ${wasUndefined}`);
  console.log(`Gained-by-merge (was <5, now ≥5): ${gainedByMerge.length}`);

  // Report a few headline cases
  const spot = [
    "cynthia-kenyon",
    "arnab-mukhopadhyay",
    "michael-klutstein",
    "carlos-lopez-otin",
    "thomas-rando",
    "anne-brunet",
    "tony-wyss-coray",
    "david-sinclair",
    "steve-horvath",
    "joao-pedro-magalhaes",
  ];
  console.log("\nSpot-check:");
  for (const slug of spot) {
    const r = researchers.find((x) => x.slug === slug);
    if (!r) continue;
    const c = r.openAlexId ? counts[r.openAlexId] : null;
    console.log(
      `  ${r.name.padEnd(28)} agingPaperCount=${String(r.agingPaperCount).padStart(4)}  (journal=${c?.journalPapers ?? "-"}, topic=${c?.topicPapers ?? "-"}, overlap=${c?.overlap ?? "-"})`
    );
  }

  await fs.writeFile(RESEARCHERS, JSON.stringify(researchers, null, 0));
  await fs.writeFile(
    REPORT,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        researchersTotal: researchers.length,
        withOpenAlexId: authorIds.size,
        updated,
        unchanged,
        noPaperMatched: zero,
        wasUndefined,
        gainedByMerge: gainedByMerge.length,
        gainedSample: gainedByMerge.slice(0, 50),
      },
      null,
      2
    )
  );
  console.log(`\nWrote ${RESEARCHERS}`);
  console.log(`Wrote ${REPORT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
