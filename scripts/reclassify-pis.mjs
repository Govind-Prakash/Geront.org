// Expanded PI classifier that supplements the original venue-based heuristic
// with OpenAlex totalWorks and geroind curation. Prevents misses like
// Julie Andersen, George Church, Valter Longo — researchers who are
// obviously PIs but publish mostly in mainstream journals, which the
// original aging-journal-only heuristic can't see.
//
// New rule (promote to isPI=true if ANY of):
//   - already isPI=true (keep)
//   - geroind match with "scientist" category
//   - totalWorks >= 100 AND agingTotal (venue ∪ topic) >= 15
//
// Usage: node scripts/reclassify-pis.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const PUBS = path.join(ROOT, "src/data/publications.json");
const GEROIND_URL = "https://geroind.com/public/data/people.json";

const TOTAL_WORKS_MIN = 100;
const AGING_TOTAL_MIN = 15;

function norm(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z ]+/g, "")
    .trim()
    .replace(/\s+/g, " ");
}
function firstLast(s) {
  const p = norm(s).split(" ");
  return `${p[0]}|${p[p.length - 1]}`;
}

async function main() {
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const pubs = JSON.parse(await fs.readFile(PUBS, "utf8"));

  const bySlug = new Map(researchers.map((r) => [r.slug, r]));
  const byOrcid = new Map();
  const byFirstLast = new Map();
  for (const r of researchers) {
    if (r.orcid) byOrcid.set(r.orcid, r);
    const k = firstLast(r.name);
    if (!byFirstLast.has(k)) byFirstLast.set(k, []);
    byFirstLast.get(k).push(r);
  }

  // Fetch geroind and compute which of ours are geroind-matched scientists.
  console.log("Fetching geroind…");
  const people = await (await fetch(GEROIND_URL, { headers: { "User-Agent": "geront.org" } })).json();
  const geroindScientists = new Set();
  for (const g of people) {
    if (!g.categories?.includes("scientist")) continue;
    let r = bySlug.get(g.slug);
    if (!r) {
      const m = g.links?.orcid?.url?.match(/(\d{4}-\d{4}-\d{4}-\d{3}[0-9X])/);
      if (m && byOrcid.has(m[1])) r = byOrcid.get(m[1]);
    }
    if (!r) {
      const cand = byFirstLast.get(firstLast(g.name.display)) || [];
      if (cand.length === 1) r = cand[0];
    }
    if (r) geroindScientists.add(r.slug);
  }
  console.log(`  geroind-scientist matches: ${geroindScientists.size}`);

  const was = researchers.filter((r) => r.isPI).length;
  let promoted = 0;
  const promotedSamples = { geroind: [], threshold: [] };

  for (const r of researchers) {
    if (r.isPI) continue;
    const agingTotal = pubs[r.slug]?.agingTotal ?? r.agingPaperCount ?? 0;
    const inGeroind = geroindScientists.has(r.slug);
    const passThreshold = (r.totalWorks || 0) >= TOTAL_WORKS_MIN && agingTotal >= AGING_TOTAL_MIN;
    if (inGeroind || passThreshold) {
      r.isPI = true;
      r.piPromotedBy = inGeroind ? "geroind" : "threshold";
      promoted++;
      if (inGeroind && promotedSamples.geroind.length < 5) promotedSamples.geroind.push(r.name);
      if (passThreshold && !inGeroind && promotedSamples.threshold.length < 10)
        promotedSamples.threshold.push(`${r.name} (${r.totalWorks}w, ${agingTotal}a)`);
    }
  }

  const now = researchers.filter((r) => r.isPI).length;
  await fs.writeFile(RESEARCHERS, JSON.stringify(researchers));

  console.log(`\nPIs: ${was} → ${now} (+${promoted})`);
  console.log(`  via geroind override: ${researchers.filter((r) => r.piPromotedBy === "geroind").length}`);
  console.log(`  via threshold:        ${researchers.filter((r) => r.piPromotedBy === "threshold").length}`);
  console.log(`\nsample geroind promotions:`);
  promotedSamples.geroind.forEach((n) => console.log(`  ${n}`));
  console.log(`\nsample threshold promotions:`);
  promotedSamples.threshold.forEach((n) => console.log(`  ${n}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
