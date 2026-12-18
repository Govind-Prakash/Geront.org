// Walk aging-topic-works-global/*.jsonl ONCE and derive, per author:
//   - institutionId + institutionName (most frequent institution)
//   - focusTopic + focusTopicLabel (most frequent primary_topic)
//
// Writes results back into researchers-data.json and researchers-extended.json.
//
// Using OpenAlex institution ID eliminates string-matching ambiguity for
// co-researcher grouping (Horvath UCLA vs Campisi USC confusion). Using
// topic ID eliminates the freeform-text "Aging research" default placeholder.
//
// Usage: node scripts/derive-institution-and-focus.mjs

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WORKS_DIR = path.join(__dirname, "aging-topic-works-global");
const TOPICS_CFG = path.join(__dirname, "aging-topics.json");
const FEATURED = path.join(ROOT, "src/data/researchers-data.json");
const EXTENDED = path.join(ROOT, "src/data/researchers-extended.json");

// Short, user-friendly topic labels
const TOPIC_LABEL = {
  T10676: "Model-organism aging",
  T10937: "Telomeres & senescence",
  T11265: "Aging & gerontology",
  T11051: "Sirtuins & resveratrol",
  T10587: "Autophagy",
  T10397: "Nutrition & aging",
  T12811: "Clinical gerontology",
};

async function main() {
  const featured = JSON.parse(await fs.readFile(FEATURED, "utf8"));
  const extended = JSON.parse(await fs.readFile(EXTENDED, "utf8"));

  // Build set of all openAlexIds we care about
  const targetOa = new Set();
  for (const r of featured) if (r.openAlexId) targetOa.add(r.openAlexId);
  for (const r of extended) if (r.openAlexId) targetOa.add(r.openAlexId);
  console.log(`Target researchers (any tier with openAlexId): ${targetOa.size}`);

  // Per author: institution count map + topic count map
  const authorStats = new Map();

  const files = (await fs.readdir(WORKS_DIR)).filter((f) => f.endsWith(".jsonl"));
  console.log(`Walking ${files.length} JSONL files…`);
  for (const f of files) {
    // Each file corresponds to one of our 7 aging topics; filename is e.g. T10587.jsonl
    const topicIdFromFile = f.replace(".jsonl", "");
    const rl = readline.createInterface({ input: createReadStream(path.join(WORKS_DIR, f)), crlfDelay: Infinity });
    let n = 0;
    for await (const line of rl) {
      if (!line) continue;
      const w = JSON.parse(line);
      for (const a of w.authorships || []) {
        if (!a.id || !targetOa.has(a.id)) continue;
        let s = authorStats.get(a.id);
        if (!s) {
          s = { inst: new Map(), topic: new Map() };
          authorStats.set(a.id, s);
        }
        if (a.inst?.id) {
          const key = a.inst.id;
          const prev = s.inst.get(key) || { count: 0, name: a.inst.name, country: a.inst.country };
          prev.count++;
          s.inst.set(key, prev);
        }
        // Use source file as topic — guaranteed to be one of our 7 aging topics
        s.topic.set(topicIdFromFile, (s.topic.get(topicIdFromFile) || 0) + 1);
      }
      n++;
    }
    console.log(`  ${f}: ${n} works processed`);
  }
  console.log(`Authors matched in crawl: ${authorStats.size}`);

  function pickTop(map) {
    let best = null, bestCount = 0;
    for (const [k, v] of map) {
      const cnt = typeof v === "number" ? v : v.count;
      if (cnt > bestCount) { bestCount = cnt; best = { key: k, val: v, count: cnt }; }
    }
    return best;
  }

  let instAssigned = 0, focusAssigned = 0;
  function enrich(r) {
    const s = authorStats.get(r.openAlexId);
    if (!s) return;
    const topInst = pickTop(s.inst);
    if (topInst) {
      r.institutionId = topInst.key.replace("https://openalex.org/", "");
      r.institutionName = topInst.val.name;
      instAssigned++;
    }
    const topTopic = pickTop(s.topic);
    if (topTopic) {
      r.focusTopicId = topTopic.key;
      r.focusTopicLabel = TOPIC_LABEL[topTopic.key] || topTopic.key;
      focusAssigned++;
    }
  }

  for (const r of featured) enrich(r);
  for (const r of extended) enrich(r);

  await fs.writeFile(FEATURED, JSON.stringify(featured));
  await fs.writeFile(EXTENDED, JSON.stringify(extended));

  console.log(`\nDone.`);
  console.log(`  institutionId assigned: ${instAssigned}`);
  console.log(`  focusTopic assigned:    ${focusAssigned}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
