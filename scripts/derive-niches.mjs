// Keyword-scan paper titles to derive 1–3 niche tags per researcher.
// Zero API calls, uses local publications.json.
//
// Requires ≥3 paper hits per niche to avoid false positives from one-off
// mentions in review papers. Caps at 3 niches per researcher.
//
// Usage: node --max-old-space-size=4096 scripts/derive-niches.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const PUBS_DIR = path.join(ROOT, "src/data/publications");

// Publications live in 27 per-letter shards (a.json ... z.json + _.json).
// Load them once, merge into a single slug → WorkEntry map.
async function loadAllPubs() {
  const files = (await fs.readdir(PUBS_DIR)).filter((f) => f.endsWith(".json"));
  const merged = {};
  for (const f of files) {
    const shard = JSON.parse(await fs.readFile(path.join(PUBS_DIR, f), "utf8"));
    Object.assign(merged, shard);
  }
  return merged;
}

const NICHES = [
  { name: "Senescence", re: /\b(senescen|SASP|senolytic|p16\s*INK4|p21\s*CIP)/i },
  { name: "Telomeres", re: /\b(telomer|TERT|telomerase)/i },
  { name: "Mitochondria", re: /\b(mitochondri|mtDNA|mitophag|oxidative\s*phosphorylation|respiratory\s*chain)/i },
  { name: "Neurodegeneration", re: /\b(Alzheimer|Parkinson|neurodegener|amyloid|tau\s*(protein|pathology|hyperphosphor)|α[-\s]?synuclein|alpha[-\s]?synuclein|synucleinopath)/i },
  { name: "Autophagy", re: /\b(autophag|ATG\d|lysosomal\s*degradation|chaperone[-\s]?mediated)/i },
  { name: "Epigenetic clocks", re: /\b(epigenetic\s*clock|DNA\s*methylation\s*clock|DNAm\s*age|GrimAge|PhenoAge|DunedinPACE|biological\s*age|Horvath\s*clock)/i },
  { name: "Reprogramming", re: /\b(reprogramming|iPSC|induced\s*pluripoten|Yamanaka|partial\s*reprogramming|OSKM)/i },
  { name: "mTOR / rapamycin", re: /\b(rapamycin|mTOR|TORC1|TORC2|rapalog)/i },
  { name: "Caloric restriction / fasting", re: /\b(caloric\s*restriction|dietary\s*restriction|intermittent\s*fasting|time[-\s]?restricted|fasting[-\s]?mimicking|FMD)/i },
  { name: "NAD+ metabolism", re: /\b(NAD\+?|NAD\s*metabolism|NMN|nicotinamide\s*riboside|nicotinamide\s*mononucleotide|PARP\s*inhib)/i },
  { name: "Stem cells / regeneration", re: /\b(stem\s*cell|progenitor|regenerat|tissue\s*engineering|organoid|parabiosis)/i },
  { name: "DNA damage / repair", re: /\b(DNA\s*damage|DNA\s*repair|genomic\s*instability|double[-\s]?strand\s*break|DSB|nucleotide\s*excision|base\s*excision)/i },
  { name: "Inflammaging", re: /\b(inflammaging|chronic\s*inflammation|NLRP3|inflammasome|aging[-\s]?associated\s*inflammation)/i },
  { name: "Proteostasis", re: /\b(proteostasis|protein\s*quality|heat\s*shock|unfolded\s*protein|protein\s*homeostasis|chaperone)/i },
  { name: "Sirtuins", re: /\b(SIRT[1-7]|sirtuin|resveratrol|NAD[-\s]?dependent\s*deacet)/i },
  // Reproductive aging — ovarian/oocyte decline, menopause biology, follicular depletion.
  // Deliberately NOT matching "ovariectom" (used broadly in cardio/bone-density aging studies,
  // would false-positive). Deliberately NOT matching "fertility" alone (too noisy — includes
  // IVF clinical work + non-biology uses).
  { name: "Reproductive aging", re: /\b(ovar(?:y|ian|ies)|oocyte|folliculogenesis|menopaus|perimenopaus|granulosa\s*cell|reproductive\s*(?:aging|lifespan|senescence)|ovarian\s*(?:reserve|senescen))/i },
];

const MIN_HITS = 3;
const MAX_TAGS = 3;

async function main() {
  console.log("Loading…");
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const pubs = await loadAllPubs();

  let tagged = 0;
  let untagged = 0;
  const distribution = new Map();

  for (const r of researchers) {
    const entry = pubs[r.slug];
    const works = entry ? [...(entry.agingWorks || []), ...(entry.works || [])] : [];
    if (!works.length) { untagged++; continue; }

    const counts = new Map();
    for (const w of works) {
      const title = w.title || "";
      if (!title) continue;
      for (const { name, re } of NICHES) {
        if (re.test(title)) counts.set(name, (counts.get(name) || 0) + 1);
      }
    }

    const passing = [...counts.entries()]
      .filter(([, c]) => c >= MIN_HITS)
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_TAGS);

    if (passing.length === 0) {
      delete r.niches;
      untagged++;
      continue;
    }

    r.niches = passing.map(([name]) => name);
    tagged++;
    for (const [name] of passing) distribution.set(name, (distribution.get(name) || 0) + 1);
  }

  await fs.writeFile(RESEARCHERS, JSON.stringify(researchers));

  console.log(`\nDone.`);
  console.log(`  researchers tagged:   ${tagged}`);
  console.log(`  untagged (no signal): ${untagged}`);
  console.log(`\nNiche distribution (researchers per niche):`);
  [...distribution.entries()].sort((a, b) => b[1] - a[1]).forEach(([k, v]) => {
    console.log(`  ${String(v).padStart(5)}  ${k}`);
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
