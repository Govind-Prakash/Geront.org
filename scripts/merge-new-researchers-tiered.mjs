// Merge the 190k topic-discovered candidates into TWO files:
//   - src/data/researchers-data.json — featured tier (shown on /researchers)
//   - src/data/researchers-extended.json — extended tier (data-only)
//
// Featured if: papers ≥ 10 AND lastAuthor ≥ 3 (senior contributor or PI).
// Everything else goes to the extended file.
//
// For featured researchers, derive agingWorks from the topic crawl and
// append to publications.json. Extended researchers get no publications
// entries (keeps storage sane).
//
// Usage: node scripts/merge-new-researchers-tiered.mjs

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
const EXTENDED = path.join(ROOT, "src/data/researchers-extended.json");
const PUBS = path.join(ROOT, "src/data/publications.json");

const FEATURED_MIN_PAPERS = 10;
const FEATURED_MIN_LAST = 3;

const COUNTRY_CODE_MAP = {
  US: "USA", GB: "UK", DE: "Germany", FR: "France", IT: "Italy", ES: "Spain",
  NL: "Netherlands", BE: "Belgium", CH: "Switzerland", AT: "Austria", SE: "Sweden",
  NO: "Norway", DK: "Denmark", FI: "Finland", PT: "Portugal", IE: "Ireland",
  JP: "Japan", KR: "South Korea", CN: "China", HK: "Hong Kong", TW: "Taiwan",
  IN: "India", IL: "Israel", AU: "Australia", NZ: "New Zealand", CA: "Canada",
  BR: "Brazil", MX: "Mexico", AR: "Argentina", CL: "Chile", RU: "Russia",
  PL: "Poland", CZ: "Czechia", GR: "Greece", TR: "Turkey", EG: "Egypt",
  ZA: "South Africa", SG: "Singapore", TH: "Thailand", MY: "Malaysia", ID: "Indonesia",
  NG: "Nigeria", KE: "Kenya",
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

function tierOf(c) {
  return c.papers >= FEATURED_MIN_PAPERS && c.lastAuthor >= FEATURED_MIN_LAST
    ? "featured"
    : "extended";
}

async function main() {
  const candidates = JSON.parse(await fs.readFile(CANDIDATES, "utf8"));
  console.log(`candidates to merge: ${candidates.length}`);

  const featured = candidates.filter((c) => tierOf(c) === "featured");
  const extended = candidates.filter((c) => tierOf(c) === "extended");
  console.log(`  featured (≥${FEATURED_MIN_PAPERS}p & ≥${FEATURED_MIN_LAST}L): ${featured.length}`);
  console.log(`  extended: ${extended.length}`);

  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const takenSlugs = new Set(researchers.map((r) => r.slug));
  const pubs = JSON.parse(await fs.readFile(PUBS, "utf8"));

  // Build index of featured oaIds so we can filter crawl output efficiently
  const featByOa = new Map();
  for (const c of featured) featByOa.set(c.openAlexId, c);

  // Walk crawl files once to collect agingWorks per featured candidate
  console.log("\nWalking crawl files for featured candidates' aging works…");
  const perAuthorWorks = new Map();
  const files = (await fs.readdir(WORKS_DIR)).filter((f) => f.endsWith(".jsonl"));
  for (const f of files) {
    const rl = readline.createInterface({ input: createReadStream(path.join(WORKS_DIR, f)), crlfDelay: Infinity });
    for await (const line of rl) {
      if (!line) continue;
      const w = JSON.parse(line);
      for (const a of w.authorships || []) {
        if (!a.id || !featByOa.has(a.id)) continue;
        let arr = perAuthorWorks.get(a.id);
        if (!arr) { arr = []; perAuthorWorks.set(a.id, arr); }
        // Trim authorships to the same shape as our other works
        const total = w.authorships.length;
        const names = w.authorships.map((x) => x.name || "?");
        arr.push({
          openAlexId: w.id,
          title: w.title,
          year: w.year,
          doi: w.doi,
          citedBy: w.citedBy,
          venue: w.venue,
          authors: {
            first: names.slice(0, 3),
            last: total > 3 ? names[total - 1] : null,
            total,
          },
        });
      }
    }
    console.log(`  processed ${f}`);
  }
  // Dedupe per author (same work tagged by multiple topics)
  for (const [oa, works] of perAuthorWorks) {
    const seen = new Map();
    for (const w of works) {
      const k = w.openAlexId || w.doi || `${w.title}|${w.year}`;
      if (!seen.has(k) || (w.citedBy || 0) > (seen.get(k).citedBy || 0)) seen.set(k, w);
    }
    perAuthorWorks.set(oa, [...seen.values()].sort((a, b) => (b.citedBy || 0) - (a.citedBy || 0)));
  }

  function toRecord(c, tier) {
    const country = COUNTRY_CODE_MAP[c.country] || c.country || "—";
    const rec = {
      slug: null, // filled below
      name: c.name,
      country,
      focus: "Aging research",
      model: "—",
      openAlexId: c.openAlexId,
    };
    if (c.primaryInst) rec.affiliation = c.primaryInst;
    rec.agingPaperCount = c.papers;
    rec.careerSpanYears = c.yearSpan;
    rec.citedBy = c.citedBySum;
    rec.pubCount = c.papers;
    if (c.orcid) rec.orcid = c.orcid;
    const isPI = c.papers >= 5 && c.yearSpan >= 2 && c.lastAuthorRatio >= 0.2;
    rec.isPI = isPI;
    if (isPI) rec.piPromotedBy = "topic-discovery";
    rec.tier = tier;
    return rec;
  }

  // Add featured researchers to main file + publications
  let featuredAdded = 0;
  let featuredPIs = 0;
  for (const c of featured) {
    if (!c.name) continue;
    const slug = uniqSlug(slugify(c.name), takenSlugs);
    takenSlugs.add(slug);
    const rec = toRecord(c, "featured");
    rec.slug = slug;
    researchers.push(rec);
    featuredAdded++;
    if (rec.isPI) featuredPIs++;

    const works = perAuthorWorks.get(c.openAlexId) || [];
    const capped = works.slice(0, 100);
    pubs[slug] = { agingWorks: capped, agingTotal: works.length };
  }

  // Build extended file (no publications, no slug conflicts needed — use OA id as slug seed)
  const extendedRecords = [];
  const extendedSlugsTaken = new Set();
  for (const c of extended) {
    if (!c.name) continue;
    const base = slugify(c.name);
    const slug = uniqSlug(base, extendedSlugsTaken);
    extendedSlugsTaken.add(slug);
    const rec = toRecord(c, "extended");
    rec.slug = slug;
    extendedRecords.push(rec);
  }

  await fs.writeFile(RESEARCHERS, JSON.stringify(researchers));
  await fs.writeFile(EXTENDED, JSON.stringify(extendedRecords));
  await fs.writeFile(PUBS, JSON.stringify(pubs));

  console.log(`\nDone.`);
  console.log(`  featured added:      ${featuredAdded}`);
  console.log(`  of which isPI=true:  ${featuredPIs}`);
  console.log(`  extended added:      ${extendedRecords.length}`);
  console.log(`  researchers-data.json total: ${researchers.length}`);
  console.log(`  researchers-extended.json:  ${extendedRecords.length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
