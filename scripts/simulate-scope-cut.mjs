// Dry-run: simulate multiple scope-cut scenarios. No files modified.
//
// Scenarios:
//   S1  — minimal:  cut J Gero B + T12811 (Clinical gerontology)
//   S2  — moderate: S1 + T10397 (Nutrition & aging)
//   S3  — aggressive: S2 + T11265 (Aging & gerontology — the catch-all mid-topic)
//   S4  — nuclear:  pure biology topics only
//                   keep topics: T10676, T10937, T10587, T11051
//                   drop topics: T10397, T11265, T12811
//                   drop journal: S2735447094 (J Gero B)
//                   (same as S3 numerically)
//
// Report drop-to-zero counts at both Featured and Extended levels,
// and probe whether population-gerontology outliers (Perianayagam et al)
// are actually removed in each.

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const JOURNAL_DIR = path.join(__dirname, "aging-works");
const TOPIC_DIR = path.join(__dirname, "aging-topic-works-global");

const SCENARIOS = [
  { name: "S1 minimal", journals: ["S2735447094"], topics: ["T12811"] },
  { name: "S2 moderate", journals: ["S2735447094"], topics: ["T12811", "T10397"] },
  { name: "S3 aggressive", journals: ["S2735447094"], topics: ["T12811", "T10397", "T11265"] },
];

// Load crawls once into memory keyed by excluded-set membership
async function loadCrawl(dir) {
  // { base: Map<authorId, Set<workId>> }
  const byBase = new Map();
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".jsonl"));
  for (const f of files) {
    const base = f.replace(".jsonl", "");
    const per = new Map();
    byBase.set(base, per);
    const rl = readline.createInterface({
      input: createReadStream(path.join(dir, f)),
      crlfDelay: Infinity,
    });
    for await (const line of rl) {
      if (!line) continue;
      let w;
      try {
        w = JSON.parse(line);
      } catch {
        continue;
      }
      if (!w.id) continue;
      for (const a of w.authorships || []) {
        if (!a.id) continue;
        let s = per.get(a.id);
        if (!s) {
          s = new Set();
          per.set(a.id, s);
        }
        s.add(w.id);
      }
    }
  }
  return byBase;
}

function countKept(authorId, journalCrawl, topicCrawl, excludedJournals, excludedTopics) {
  const keep = new Set();
  for (const [base, per] of journalCrawl) {
    if (excludedJournals.includes(base)) continue;
    const s = per.get(authorId);
    if (s) for (const w of s) keep.add(w);
  }
  for (const [base, per] of topicCrawl) {
    if (excludedTopics.includes(base)) continue;
    const s = per.get(authorId);
    if (s) for (const w of s) keep.add(w);
  }
  return keep.size;
}

async function main() {
  console.log("Loading journal crawl…");
  const journalCrawl = await loadCrawl(JOURNAL_DIR);
  console.log(`  ${journalCrawl.size} journal files loaded`);

  console.log("Loading topic crawl…");
  const topicCrawl = await loadCrawl(TOPIC_DIR);
  console.log(`  ${topicCrawl.size} topic files loaded`);

  const featured = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/researchers-data.json"), "utf8"));
  const extended = JSON.parse(await fs.readFile(path.join(ROOT, "src/data/researchers-extended.json"), "utf8"));

  for (const S of SCENARIOS) {
    console.log("\n============================================================");
    console.log(`SCENARIO ${S.name}`);
    console.log(`  excluded journals: ${S.journals.join(", ")}`);
    console.log(`  excluded topics:   ${S.topics.join(", ")}`);
    console.log("============================================================");

    function tally(list, label) {
      let total = 0;
      let dropToZero = 0;
      let reduced = 0;
      let unchanged = 0;
      let noPapers = 0;
      const removedSamples = [];
      for (const r of list) {
        total++;
        if (!r.openAlexId) continue;
        const before = r.agingPaperCount ?? 0;
        const after = countKept(r.openAlexId, journalCrawl, topicCrawl, S.journals, S.topics);
        if (before === 0 && after === 0) {
          noPapers++;
          continue;
        }
        if (after === 0) {
          dropToZero++;
          if (removedSamples.length < 5) {
            removedSamples.push({ name: r.name, country: r.country, before, cites: r.citedBy });
          }
        } else if (after < before) reduced++;
        else unchanged++;
      }
      console.log(`  ${label}: total ${total}, remove ${dropToZero} (${(100 * dropToZero / total).toFixed(2)}%), reduced ${reduced}, unchanged ${unchanged}`);
      removedSamples.forEach((s) => console.log(`    e.g. ${s.name.padEnd(30)} ${(s.country ?? "?").padEnd(16)} aging-papers=${s.before} cites=${s.cites ?? "?"}`));
      return dropToZero;
    }

    tally(featured, "Featured");
    tally(extended, "Extended");

    // Check pop-gerontology outliers
    const popCheck = ["arokiasamy-perianayagam", "t-muhammad", "shobhit-srivastava", "sanjay-kumar-mohanty"];
    console.log(`\n  pop-gerontology outliers after ${S.name}:`);
    for (const slug of popCheck) {
      const r = featured.find((x) => x.slug === slug);
      if (!r?.openAlexId) {
        console.log(`    ${slug}: (not in featured)`);
        continue;
      }
      const after = countKept(r.openAlexId, journalCrawl, topicCrawl, S.journals, S.topics);
      const verdict = after === 0 ? "REMOVED" : `kept (count → ${after})`;
      console.log(`    ${r.name.padEnd(28)} ${verdict}`);
    }

    // Spot check canonical biologists
    const bioCheck = [
      "david-sinclair",
      "steve-horvath",
      "cynthia-kenyon",
      "arnab-mukhopadhyay",
      "michael-klutstein",
      "carlos-lopez-otin",
      "anne-brunet",
      "vera-gorbunova",
      "james-kirkland",
      "tommy-cederholm",
      "francesco-landi",
    ];
    console.log(`\n  biologists / translational after ${S.name}:`);
    for (const slug of bioCheck) {
      const r = featured.find((x) => x.slug === slug);
      if (!r?.openAlexId) continue;
      const after = countKept(r.openAlexId, journalCrawl, topicCrawl, S.journals, S.topics);
      const verdict = after === 0 ? "!!! REMOVED !!!" : `→ ${after}`;
      console.log(`    ${r.name.padEnd(28)} ${String(r.agingPaperCount ?? 0).padStart(4)} ${verdict}`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
