// For each featured researcher, walk their agingWorks titles and count
// organism keyword matches. Assign top 1–2 organisms as the model field.
// If <3 total hits across all their papers, leave as "Various".
//
// Zero API calls, uses local publications.json.
//
// Usage: node --max-old-space-size=4096 scripts/derive-model-organism.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const PUBS = path.join(ROOT, "src/data/publications.json");

// Word-boundary patterns so "mouse" in "famously" doesn't match
const ORGANISM_PATTERNS = [
  { name: "C. elegans", re: /\b(c\.?\s*elegans|caenorhabditis|nematode)s?\b/i },
  { name: "Drosophila", re: /\b(drosophila|fruit\s*fl(y|ies))\b/i },
  { name: "Mouse", re: /\b(mouse|mice|murine|mus\s+musculus)\b/i },
  { name: "Rat", re: /\b(rat|rats|rattus)\b/i },
  { name: "Yeast", re: /\b(yeast|saccharomyces|s\.?\s*cerevisiae)\b/i },
  { name: "Zebrafish", re: /\b(zebrafish|danio\s+rerio)\b/i },
  { name: "Killifish", re: /\b(killifish|nothobranchius)\b/i },
  { name: "Naked mole rat", re: /\b(naked\s*mole[-\s]*rat|heterocephalus)\b/i },
  { name: "Non-human primate", re: /\b(macaque|marmoset|rhesus|cynomolgus|non[-\s]*human\s*primate|nhp)\b/i },
  { name: "Dog", re: /\b(dog|dogs|canine|canis\s+familiaris)\b/i },
  { name: "Human (clinical)", re: /\b(patient|patients|clinical\s+trial|cohort|clinical\s+study|randomi[sz]ed\s+controlled)\b/i },
  { name: "Human (molecular)", re: /\b(human\s+cells?|hela|hek293|primary\s+human|human\s+fibroblasts|ipsc|organoid|peripheral\s+blood)\b/i },
  { name: "Hydra", re: /\b(hydra)\b/i },
  { name: "Planaria", re: /\b(planaria|planarian|schmidtea)\b/i },
  { name: "Arabidopsis", re: /\barabidopsis\b/i },
  { name: "Bat", re: /\b(bat|bats|myotis)\b/i },
];

const MIN_HITS = 3;
const MAX_LIST = 2; // join top 2 organisms max

async function main() {
  console.log("Loading data…");
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const pubs = JSON.parse(await fs.readFile(PUBS, "utf8"));

  let assigned = 0;
  let stayedVarious = 0;
  let noPapers = 0;
  const distribution = new Map();

  for (const r of researchers) {
    const entry = pubs[r.slug];
    if (!entry) { noPapers++; continue; }
    const works = [...(entry.agingWorks || []), ...(entry.works || [])];
    if (!works.length) { noPapers++; continue; }

    const counts = new Map();
    let totalHits = 0;
    for (const w of works) {
      const title = w.title || "";
      if (!title) continue;
      for (const { name, re } of ORGANISM_PATTERNS) {
        if (re.test(title)) {
          counts.set(name, (counts.get(name) || 0) + 1);
          totalHits++;
        }
      }
    }

    if (totalHits < MIN_HITS) {
      stayedVarious++;
      continue;
    }

    // Collapse "Human (clinical)" + "Human (molecular)" into "Human" when both
    // present — a cleaner label; distinction rarely matters.
    const cl = counts.get("Human (clinical)") || 0;
    const mol = counts.get("Human (molecular)") || 0;
    if (cl && mol) {
      counts.delete("Human (clinical)");
      counts.delete("Human (molecular)");
      counts.set("Human", cl + mol);
    } else if (cl > 0 && mol === 0) {
      counts.delete("Human (clinical)");
      counts.set("Human", cl);
    } else if (mol > 0 && cl === 0) {
      counts.delete("Human (molecular)");
      counts.set("Human", mol);
    }

    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const top = sorted.slice(0, MAX_LIST).map(([name]) => name);
    const label = top.join(", ");
    r.model = label;
    assigned++;
    distribution.set(label, (distribution.get(label) || 0) + 1);
  }

  await fs.writeFile(RESEARCHERS, JSON.stringify(researchers));

  console.log(`\nDone.`);
  console.log(`  assigned specific model: ${assigned}`);
  console.log(`  stayed "Various" (<${MIN_HITS} hits): ${stayedVarious}`);
  console.log(`  no paper entries: ${noPapers}`);
  console.log(`\nTop 25 model labels:`);
  [...distribution.entries()].sort((a, b) => b[1] - a[1]).slice(0, 25).forEach(([k, v]) => {
    console.log(`  ${String(v).padStart(5)}  ${k}`);
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
