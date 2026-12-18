// Merge new-researcher-candidates.json into src/data/researchers-data.json.
// Also derives agingWorks per new researcher from the topic crawl output
// and writes into src/data/publications.json.
//
// isPI is set at merge time using the same rule as reclassify-pis.mjs:
//   lastAuthorRatio >= 0.2 AND papers >= 5 AND yearSpan >= 2
//
// Usage: node scripts/merge-new-researchers.mjs

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CANDIDATES = path.join(__dirname, "new-researcher-candidates.json");
const WORKS_DIR = path.join(__dirname, "aging-topic-works-global");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const PUBS = path.join(ROOT, "src/data/publications.json");

const COUNTRY_CODE_MAP = {
  US: "USA", GB: "UK", DE: "Germany", FR: "France", IT: "Italy", ES: "Spain",
  NL: "Netherlands", BE: "Belgium", CH: "Switzerland", AT: "Austria", SE: "Sweden",
  NO: "Norway", DK: "Denmark", FI: "Finland", PT: "Portugal", IE: "Ireland",
  JP: "Japan", KR: "South Korea", CN: "China", HK: "Hong Kong", TW: "Taiwan",
  IN: "India", IL: "Israel", AU: "Australia", NZ: "New Zealand", CA: "Canada",
  BR: "Brazil", MX: "Mexico", AR: "Argentina", CL: "Chile", RU: "Russia",
  PL: "Poland", CZ: "Czechia", GR: "Greece", TR: "Turkey", EG: "Egypt",
  ZA: "South Africa", SG: "Singapore", TH: "Thailand", MY: "Malaysia", ID: "Indonesia",
};

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function uniqSlug(base, taken) {
  let s = base, i = 2;
  while (taken.has(s)) s = `${base}-${i++}`;
  return s;
}

async function main() {
  const candidates = JSON.parse(await fs.readFile(CANDIDATES, "utf8"));
  console.log(`candidates to merge: ${candidates.length}`);

  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const takenSlugs = new Set(researchers.map((r) => r.slug));
  const pubs = JSON.parse(await fs.readFile(PUBS, "utf8"));

  // Build a candidate-oaId set so we can filter crawl output efficiently
  const candByOa = new Map();
  for (const c of candidates) candByOa.set(c.openAlexId, c);

  // Walk crawl files to collect agingWorks per new candidate
  console.log("Walking crawl files for new candidates' aging works…");
  const perAuthorWorks = new Map();
  const files = (await fs.readdir(WORKS_DIR)).filter((f) => f.endsWith(".jsonl"));
  for (const f of files) {
    const rl = readline.createInterface({ input: createReadStream(path.join(WORKS_DIR, f)), crlfDelay: Infinity });
    for await (const line of rl) {
      if (!line) continue;
      const w = JSON.parse(line);
      for (const a of w.authorships || []) {
        if (!a.id || !candByOa.has(a.id)) continue;
        let arr = perAuthorWorks.get(a.id);
        if (!arr) { arr = []; perAuthorWorks.set(a.id, arr); }
        arr.push({
          openAlexId: w.id,
          title: w.title,
          year: w.year,
          doi: w.doi,
          citedBy: w.citedBy,
          venue: w.venue,
        });
      }
    }
  }

  // Dedupe per author (same work tagged by multiple topics appears twice)
  for (const [oa, works] of perAuthorWorks) {
    const seen = new Map();
    for (const w of works) {
      const k = w.openAlexId || w.doi || `${w.title}|${w.year}`;
      if (!seen.has(k) || (w.citedBy || 0) > (seen.get(k).citedBy || 0)) seen.set(k, w);
    }
    perAuthorWorks.set(oa, [...seen.values()].sort((a, b) => (b.citedBy || 0) - (a.citedBy || 0)));
  }

  // Build new researcher records
  let added = 0;
  let pisAdded = 0;
  for (const c of candidates) {
    if (!c.name) continue;
    const slug = uniqSlug(slugify(c.name), takenSlugs);
    takenSlugs.add(slug);

    const lastAuthorRatio = c.lastAuthorRatio;
    const isPI = c.papers >= 5 && c.yearSpan >= 2 && lastAuthorRatio >= 0.2;
    if (isPI) pisAdded++;

    const country = COUNTRY_CODE_MAP[c.country] || c.country || "—";
    const rec = {
      slug,
      name: c.name,
      country,
      focus: "Aging research",
      model: "—",
      openAlexId: c.openAlexId,
      affiliation: c.primaryInst || undefined,
      agingPaperCount: c.papers,
      careerSpanYears: c.yearSpan,
      citedBy: c.citedBySum,
      pubCount: c.papers,
    };
    if (c.orcid) rec.orcid = c.orcid;
    if (isPI) {
      rec.isPI = true;
      rec.piPromotedBy = "topic-discovery";
    } else {
      rec.isPI = false;
    }
    researchers.push(rec);

    const works = perAuthorWorks.get(c.openAlexId) || [];
    const capped = works.slice(0, 100);
    pubs[slug] = {
      agingWorks: capped,
      agingTotal: works.length,
    };

    added++;
  }

  await fs.writeFile(RESEARCHERS, JSON.stringify(researchers));
  await fs.writeFile(PUBS, JSON.stringify(pubs));

  console.log(`\nAdded ${added} new researchers (${pisAdded} classified as PI)`);
  console.log(`dataset now: ${researchers.length} researchers`);
}

main().catch((e) => { console.error(e); process.exit(1); });
