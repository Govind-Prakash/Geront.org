// Split src/data/publications.json (~186 MB) into 26 per-letter shards
// under src/data/publications/, so no single file exceeds GitHub's 100 MB
// limit and we can drop Git LFS.
//
// Each shard: { "<slug>": { agingWorks, agingTotal, works?, error? }, ... }
// Shards are keyed by the first letter of the researcher's slug (a–z).
//
// Usage: node --max-old-space-size=4096 scripts/shard-publications.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src/data/publications.json");
const OUT_DIR = path.join(ROOT, "src/data/publications");

async function main() {
  console.log("Reading source…");
  const data = JSON.parse(await fs.readFile(SRC, "utf8"));
  const slugs = Object.keys(data);
  console.log(`  ${slugs.length} researcher entries`);

  await fs.mkdir(OUT_DIR, { recursive: true });

  const shards = new Map();
  for (const slug of slugs) {
    const first = (slug[0] || "_").toLowerCase();
    const bucket = /^[a-z]$/.test(first) ? first : "_";
    if (!shards.has(bucket)) shards.set(bucket, {});
    shards.get(bucket)[slug] = data[slug];
  }

  let totalBytes = 0;
  for (const [bucket, entries] of shards) {
    const json = JSON.stringify(entries);
    const p = path.join(OUT_DIR, `${bucket}.json`);
    await fs.writeFile(p, json);
    const mb = (json.length / 1024 / 1024).toFixed(1);
    totalBytes += json.length;
    console.log(`  ${bucket}.json  ${mb.padStart(6)} MB  ${Object.keys(entries).length} researchers`);
  }

  const totalMb = (totalBytes / 1024 / 1024).toFixed(1);
  console.log(`\nDone. ${shards.size} shards, ${totalMb} MB total.`);
  console.log(`Max shard: ${(Math.max(...[...shards.values()].map((s) => JSON.stringify(s).length)) / 1024 / 1024).toFixed(1)} MB`);
}

main().catch((e) => { console.error(e); process.exit(1); });
