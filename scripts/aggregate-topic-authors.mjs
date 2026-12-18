// Walk scripts/aging-topic-works-global/*.jsonl and aggregate per-author
// statistics. Apply hygiene filters to produce new researcher candidates.
//
// Filters:
//  - ≥3 topic-matched papers
//  - papers span ≥2 distinct years (filters news-blurb case where a Nature
//    writer covers aging for one year only)
//  - at least one authored paper has a research-institution affiliation
//    (publisher-only authors are discarded — catches Nature News writers)
//  - aggregated paper count ≤ 500 (above this, disambiguation collision
//    is almost certain)
//  - skip if already in our researchers-data.json (by openAlexId, orcid,
//    or first+last name)
//
// Usage: node scripts/aggregate-topic-authors.mjs

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const WORKS_DIR = path.join(__dirname, "aging-topic-works-global");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const OUT = path.join(__dirname, "new-researcher-candidates.json");

// Institution types considered "research institutions" for filtering
const RESEARCH_TYPES = new Set(["education", "facility", "government", "nonprofit", "healthcare", "company"]);
// Anything "other" or publisher-like: filtered out
const PUBLISHER_PATTERNS = /\b(nature publishing|springer|elsevier|wiley|taylor.? francis|publisher|publishing group|publications)\b/i;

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
  if (p.length < 2) return null;
  return `${p[0]}|${p[p.length - 1]}`;
}

async function main() {
  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const ourOa = new Set(researchers.filter((r) => r.openAlexId).map((r) => r.openAlexId));
  const ourOrcid = new Set(researchers.filter((r) => r.orcid).map((r) => r.orcid));
  const ourFl = new Set(
    researchers.map((r) => firstLast(r.name)).filter(Boolean)
  );

  const files = (await fs.readdir(WORKS_DIR)).filter((f) => f.endsWith(".jsonl"));
  console.log(`${files.length} topic files to aggregate`);

  const authors = new Map();
  let totalWorks = 0;
  for (const f of files) {
    const rl = readline.createInterface({
      input: createReadStream(path.join(WORKS_DIR, f)),
      crlfDelay: Infinity,
    });
    let topicCount = 0;
    for await (const line of rl) {
      if (!line) continue;
      const w = JSON.parse(line);
      topicCount++;
      totalWorks++;
      const n = w.authorships?.length || 0;
      for (const a of w.authorships || []) {
        if (!a.id) continue;
        let e = authors.get(a.id);
        if (!e) {
          e = {
            id: a.id,
            names: new Map(), // display_name -> count
            orcid: null,
            papers: 0,
            lastAuthor: 0,
            firstAuthor: 0,
            years: new Set(),
            institutions: new Map(), // name -> { count, country, type }
            researchAffiliated: false,
            citedBySum: 0,
            workIds: [],
          };
          authors.set(a.id, e);
        }
        if (a.name) e.names.set(a.name, (e.names.get(a.name) || 0) + 1);
        if (a.orcid && !e.orcid) e.orcid = a.orcid;
        e.papers++;
        if (a.pos === "last" && n > 1) e.lastAuthor++;
        if (a.pos === "first") e.firstAuthor++;
        if (w.year) e.years.add(w.year);
        e.citedBySum += w.citedBy || 0;
        e.workIds.push({ id: w.id, year: w.year, cites: w.citedBy, pos: a.pos });
        if (a.inst) {
          const key = a.inst.name;
          const cur = e.institutions.get(key) || { count: 0, country: a.inst.country, type: a.inst.type };
          cur.count++;
          e.institutions.set(key, cur);
          if (RESEARCH_TYPES.has(a.inst.type) && !PUBLISHER_PATTERNS.test(a.inst.name || "")) {
            e.researchAffiliated = true;
          }
        }
      }
    }
    console.log(`  ${f}: ${topicCount} works`);
  }
  console.log(`\naggregated authors: ${authors.size} from ${totalWorks} works`);

  // Apply filters
  let passFilters = 0;
  let newCandidates = [];
  let rejectReasons = { tooFew: 0, singleYear: 0, noResearchAff: 0, disambigSuspect: 0, papersPerYear: 0, alreadyOurs: 0 };

  for (const [id, e] of authors) {
    if (e.papers < 3) { rejectReasons.tooFew++; continue; }
    if (e.years.size < 2) { rejectReasons.singleYear++; continue; }
    if (!e.researchAffiliated) { rejectReasons.noResearchAff++; continue; }
    if (e.papers > 500) { rejectReasons.disambigSuspect++; continue; }
    // Papers/year > 30 signals disambiguation collision (no human sustains that rate).
    const years = [...e.years].sort((a, b) => a - b);
    const span = Math.max(1, years[years.length - 1] - years[0]);
    if (e.papers / span > 30) { rejectReasons.papersPerYear++; continue; }
    passFilters++;

    // Already ours?
    if (ourOa.has(id)) { rejectReasons.alreadyOurs++; continue; }
    if (e.orcid && ourOrcid.has(e.orcid)) { rejectReasons.alreadyOurs++; continue; }
    const name = [...e.names.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    const fl = name ? firstLast(name) : null;
    if (fl && ourFl.has(fl)) { rejectReasons.alreadyOurs++; continue; }

    // Pick primary institution (most common)
    const [primaryInst] = [...e.institutions.entries()].sort((a, b) => b[1].count - a[1].count);
    newCandidates.push({
      openAlexId: id,
      name,
      orcid: e.orcid,
      papers: e.papers,
      lastAuthor: e.lastAuthor,
      firstAuthor: e.firstAuthor,
      lastAuthorRatio: e.lastAuthor / e.papers,
      yearSpan: years[years.length - 1] - years[0],
      yearFirst: years[0],
      yearLast: years[years.length - 1],
      citedBySum: e.citedBySum,
      primaryInst: primaryInst?.[0] || null,
      country: primaryInst?.[1]?.country || null,
      instType: primaryInst?.[1]?.type || null,
    });
  }

  // Sort by last-author count desc (better PI signal)
  newCandidates.sort(
    (a, b) => b.lastAuthor - a.lastAuthor || b.papers - a.papers
  );

  await fs.writeFile(OUT, JSON.stringify(newCandidates));

  console.log(`\nFilter summary:`);
  console.log(`  passed all filters:    ${passFilters}`);
  console.log(`  rejected (too few):    ${rejectReasons.tooFew}`);
  console.log(`  rejected (one year):   ${rejectReasons.singleYear}`);
  console.log(`  rejected (no res aff): ${rejectReasons.noResearchAff}`);
  console.log(`  rejected (disambig):   ${rejectReasons.disambigSuspect}`);
  console.log(`  rejected (>30 p/yr):   ${rejectReasons.papersPerYear}`);
  console.log(`  rejected (already ours): ${rejectReasons.alreadyOurs}`);
  console.log(`\nNEW CANDIDATES: ${newCandidates.length}`);
  console.log(`\nTop 20 by last-author count:`);
  newCandidates.slice(0, 20).forEach((c) => {
    console.log(
      `  ${String(c.papers).padStart(3)}p ${String(c.lastAuthor).padStart(3)}L  span=${c.yearSpan}y  ${(c.name || "?").padEnd(32).slice(0, 32)}  ${c.primaryInst?.slice(0, 40) || "?"}  [${c.country || "?"}]`
    );
  });
}

main().catch((e) => { console.error(e); process.exit(1); });
