// Applies "aging researcher" + "PI" criteria to aggregated authors.
//
// Aging researcher (STRICT): ≥5 papers in dedicated aging journals.
// PI heuristic:
//   - agingPaperCount ≥ 5
//   - careerSpanYears ≥ 8
//   - recent (2020+) last-author ratio ≥ 0.35
//   - OR ≥ 10 total aging papers (established presence)
//
// Writes scripts/aging-researchers-classified.json with a flag
// per author plus a numeric piScore (0..1) so the UI can sort /
// show confidence.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IN = path.join(__dirname, "aging-authors-raw.json");
const OUT = path.join(__dirname, "aging-researchers-classified.json");

function classify(a) {
  const total = a.agingPaperCount;
  const careerSpan = a.careerSpanYears;
  const recentTotal =
    (a.recentPos?.first ?? 0) +
    (a.recentPos?.middle ?? 0) +
    (a.recentPos?.last ?? 0);
  const recentLast = a.recentPos?.last ?? 0;
  const recentLastRatio = recentTotal > 0 ? recentLast / recentTotal : 0;

  // Normalised individual scores (clamped 0..1)
  const totalScore = Math.min(total / 20, 1); // 20+ papers = full score
  const careerScore = Math.min(careerSpan / 15, 1); // 15y = full
  const ratioScore = Math.min(recentLastRatio / 0.6, 1); // 60% last-author = full
  const establishedScore = total >= 10 ? 1 : 0;

  // Weighted composite (0..1)
  const piScore =
    0.3 * totalScore +
    0.2 * careerScore +
    0.35 * ratioScore +
    0.15 * establishedScore;

  // Boolean classification
  const isPI =
    total >= 5 &&
    careerSpan >= 8 &&
    (recentLastRatio >= 0.35 || total >= 10);

  return { isPI, piScore: Math.round(piScore * 100) / 100 };
}

async function main() {
  const raw = JSON.parse(await fs.readFile(IN, "utf8"));
  console.log(`Loaded ${raw.length} raw authors`);

  // Filter: aging researcher = ≥5 aging papers
  const researchers = raw.filter((a) => a.agingPaperCount >= 5);
  console.log(`Aging researchers (≥5 aging papers): ${researchers.length}`);

  // Classify PI vs non-PI
  for (const a of researchers) {
    const c = classify(a);
    a.isPI = c.isPI;
    a.piScore = c.piScore;
  }

  const pis = researchers.filter((a) => a.isPI);
  console.log(`  PIs: ${pis.length}`);
  console.log(`  Non-PIs (postdocs/students/staff): ${researchers.length - pis.length}`);

  // Sort PIs first, then by piScore desc then total papers
  researchers.sort((a, b) => {
    if (a.isPI !== b.isPI) return a.isPI ? -1 : 1;
    if (a.piScore !== b.piScore) return b.piScore - a.piScore;
    return b.agingPaperCount - a.agingPaperCount;
  });

  await fs.writeFile(OUT, JSON.stringify(researchers, null, 0));

  // Print distribution
  const pubBuckets = { "5-9": 0, "10-19": 0, "20-49": 0, "50-99": 0, "100+": 0 };
  for (const a of researchers) {
    const n = a.agingPaperCount;
    if (n < 10) pubBuckets["5-9"]++;
    else if (n < 20) pubBuckets["10-19"]++;
    else if (n < 50) pubBuckets["20-49"]++;
    else if (n < 100) pubBuckets["50-99"]++;
    else pubBuckets["100+"]++;
  }
  console.log(`\nDistribution of aging paper counts:`);
  for (const [k, v] of Object.entries(pubBuckets)) {
    console.log(`  ${k.padEnd(8)}: ${v}`);
  }

  console.log(`\nWrote ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
