// Produce a slim researchers-list.json for client-bundled surfaces
// (/researchers, /rank, /researchers top-3 stack). The full
// researchers-data.json is ~11MB because it includes bios, ORCIDs,
// institution arrays, OpenAlex IDs, etc. — none of which the list
// view uses. Shipping 11MB to every visitor defeats the point of
// client-side pagination.
//
// Slim version keeps only the fields the list/rank clients actually
// touch (~14 fields). Expected: ~3-4MB uncompressed, ~800KB gzipped.
// Full data remains in researchers-data.json for profile pages,
// server-only API routes, and anywhere else that needs the rich shape.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const IN = path.join(ROOT, "src/data/researchers-data.json");
const OUT = path.join(ROOT, "src/data/researchers-list.json");

// Fields required by /researchers list, /rank table, and TopResearchersStack.
// Verified against `grep -oE "r\\.[a-zA-Z]+"` over those components.
const KEEP = [
  "slug",
  "name",
  "country",
  "focus",
  "model",
  "affiliation",
  "niches",
  "isPI",
  "deceased",
  "photo",
  "agingPaperCount",
  "pubCount",
  "totalWorks",
  "citedBy",
  "isAgingFocused",
];

async function main() {
  const full = JSON.parse(await fs.readFile(IN, "utf8"));
  const slim = full.map((r) => {
    const out = {};
    for (const k of KEEP) {
      if (r[k] !== undefined) out[k] = r[k];
    }
    return out;
  });
  const json = JSON.stringify(slim);
  await fs.writeFile(OUT, json);

  const fullBytes = (await fs.stat(IN)).size;
  const slimBytes = Buffer.byteLength(json, "utf8");
  console.log(`full → ${(fullBytes / 1024 / 1024).toFixed(2)} MB`);
  console.log(`slim → ${(slimBytes / 1024 / 1024).toFixed(2)} MB  (${((slimBytes / fullBytes) * 100).toFixed(0)}% of full)`);
  console.log(`wrote ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
