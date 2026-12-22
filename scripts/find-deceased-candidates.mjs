// Find Wikidata entries whose ORCID matches one of ours AND that have a
// death date (P570). Writes candidates to DATA_REVIEW.md for human review.
// We NEVER auto-mark anyone deceased from this script's output — a human
// must verify each entry against a source URL before publication.
//
// Strategy: query Wikidata SPARQL in batches of ORCIDs (one broad query
// times out on the public endpoint). Each batch returns only the matches.
//
// Usage: node scripts/find-deceased-candidates.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const REPORT = path.join(ROOT, "DATA_REVIEW.md");
const BATCH = 400;
const SPARQL_URL = "https://query.wikidata.org/sparql";

async function sparql(query) {
  const res = await fetch(SPARQL_URL, {
    method: "POST",
    headers: {
      "User-Agent": "geront.org/1.0 (hello@geront.org)",
      "Accept": "application/sparql-results+json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ query }),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text().then(t => t.slice(0, 200))}`);
  return res.json();
}

async function main() {
  const data = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const bySlug = new Map();
  const orcids = [];
  for (const r of data) {
    if (r.orcid) {
      orcids.push(r.orcid);
      bySlug.set(r.orcid, r);
    }
  }
  console.log(`checking ${orcids.length} ORCIDs in batches of ${BATCH}`);

  const matches = new Map();
  for (let i = 0; i < orcids.length; i += BATCH) {
    const batch = orcids.slice(i, i + BATCH);
    const values = batch.map((o) => `"${o}"`).join(" ");
    const query = `SELECT ?person ?personLabel ?orcid ?dod WHERE {
  VALUES ?orcid { ${values} }
  ?person wdt:P496 ?orcid .
  ?person wdt:P570 ?dod .
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`;
    try {
      const j = await sparql(query);
      for (const row of j.results.bindings) {
        const orcid = row.orcid.value;
        const r = bySlug.get(orcid);
        if (!r) continue;
        const qid = row.person.value.replace("http://www.wikidata.org/entity/", "");
        matches.set(r.slug, {
          slug: r.slug,
          name: r.name,
          orcid,
          wikidataQid: qid,
          wikidataLabel: row.personLabel?.value,
          deathDate: row.dod.value.slice(0, 10),
        });
      }
      if ((i / BATCH) % 5 === 0) {
        console.log(`  batch ${i / BATCH + 1}/${Math.ceil(orcids.length / BATCH)} · running total ${matches.size}`);
      }
    } catch (e) {
      console.error(`  batch ${i / BATCH} failed: ${e.message}`);
      // Back off
      await new Promise((r) => setTimeout(r, 2000));
    }
    // Polite delay
    await new Promise((r) => setTimeout(r, 300));
  }

  const list = [...matches.values()].sort((a, b) => a.name.localeCompare(b.name));
  console.log(`\nMatches: ${list.length}`);

  // Append / replace section in DATA_REVIEW.md
  const today = new Date().toISOString().slice(0, 10);
  const lines = [];
  lines.push(`\n## Deceased candidates from Wikidata (ORCID match) — ${today}\n`);
  lines.push(`${list.length} candidates. Each requires human verification before marking deceased in the dataset.`);
  lines.push(`Source: Wikidata SPARQL. ORCID-match only (no name-only fuzzy matches).\n`);
  lines.push(`| slug | name | orcid | death date (Wikidata) | Wikidata |`);
  lines.push(`|---|---|---|---|---|`);
  for (const m of list) {
    lines.push(`| \`${m.slug}\` | ${m.name} | ${m.orcid} | ${m.deathDate} | [${m.wikidataQid}](https://www.wikidata.org/wiki/${m.wikidataQid}) |`);
  }

  let review = "";
  try { review = await fs.readFile(REPORT, "utf8"); } catch {}
  if (!review) {
    review = "# DATA_REVIEW\n\nAutomated data-quality findings that need a human decision before publication.\n";
  }
  review = review.replace(/\n## Deceased candidates from Wikidata.*?(?=\n## |$)/s, "");
  review += lines.join("\n") + "\n";
  await fs.writeFile(REPORT, review);
  console.log(`Wrote ${list.length} candidates to ${REPORT}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
