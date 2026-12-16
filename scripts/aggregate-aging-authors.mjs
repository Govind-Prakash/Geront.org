// Reads scripts/aging-works/*.jsonl, aggregates per-author stats,
// writes scripts/aging-authors-raw.json.
//
// For each author found in any aging work:
//   - counts of first/middle/last authorship in aging journals
//   - earliest / latest aging paper year
//   - set of aging journals they've published in
//   - set of institutions seen in authorship affiliations

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKS_DIR = path.join(__dirname, "aging-works");
const SOURCES = path.join(__dirname, "openalex-sources.json");
const OUT = path.join(__dirname, "aging-authors-raw.json");

async function main() {
  const sources = JSON.parse(await fs.readFile(SOURCES, "utf8"));
  const sourceName = Object.fromEntries(sources.map((s) => [s.id, s.name]));

  const files = await fs.readdir(WORKS_DIR);
  const jsonlFiles = files.filter((f) => f.endsWith(".jsonl"));
  console.log(`Processing ${jsonlFiles.length} journal files`);

  const authors = {};
  let totalWorks = 0;

  for (const file of jsonlFiles) {
    const sourceId = file.replace(".jsonl", "");
    const name = sourceName[sourceId] || sourceId;
    const content = await fs.readFile(path.join(WORKS_DIR, file), "utf8");
    const lines = content.split("\n").filter(Boolean);
    console.log(`  ${name}: ${lines.length} works`);

    for (const line of lines) {
      let work;
      try {
        work = JSON.parse(line);
      } catch {
        continue;
      }
      totalWorks++;
      const year = work.year;
      const authorships = work.authorships || [];

      for (const a of authorships) {
        if (!a.id) continue;

        if (!authors[a.id]) {
          authors[a.id] = {
            id: a.id,
            name: a.name,
            orcid: a.orcid,
            first: 0,
            middle: 0,
            last: 0,
            years: new Set(),
            recentYears: new Set(),
            recentPos: { first: 0, middle: 0, last: 0 },
            journals: new Set(),
            institutions: new Set(),
            countries: new Set(),
            papers: [],
          };
        }
        const au = authors[a.id];
        if (a.name && !au.name) au.name = a.name;
        if (a.orcid && !au.orcid) au.orcid = a.orcid;

        au[a.pos]++;
        if (year) au.years.add(year);
        if (year && year >= 2020) {
          au.recentYears.add(year);
          au.recentPos[a.pos]++;
        }
        au.journals.add(name);
        for (const inst of a.institutions || []) {
          if (inst.name) au.institutions.add(inst.name);
          if (inst.country) au.countries.add(inst.country);
        }
        au.papers.push({
          id: work.id,
          year: year,
          pos: a.pos,
          journal: name,
          citedBy: work.citedBy,
        });
      }
    }
  }

  // Serialize Sets to Arrays
  const out = Object.values(authors).map((a) => ({
    ...a,
    years: Array.from(a.years).sort(),
    recentYears: Array.from(a.recentYears).sort(),
    journals: Array.from(a.journals),
    institutions: Array.from(a.institutions),
    countries: Array.from(a.countries),
    agingPaperCount: a.first + a.middle + a.last,
    careerSpanYears:
      a.years.size > 0 ? Math.max(...a.years) - Math.min(...a.years) : 0,
  }));

  await fs.writeFile(OUT, JSON.stringify(out, null, 0));

  console.log(`\nTotal works processed: ${totalWorks}`);
  console.log(`Unique authors: ${out.length}`);
  console.log(`  with ≥5 aging papers: ${out.filter((a) => a.agingPaperCount >= 5).length}`);
  console.log(`  with ≥10 aging papers: ${out.filter((a) => a.agingPaperCount >= 10).length}`);
  console.log(`  with ORCID: ${out.filter((a) => a.orcid).length}`);
  console.log(`Wrote ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
