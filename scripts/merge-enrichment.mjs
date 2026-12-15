// Merge scripts/enrichment.json into src/data/researchers.ts
// Quality filter: only merge fields when pubCount >= MIN_PUB_COUNT, as low
// pubCount matches are frequently wrong-person. If the match is a weak one
// (no ORCID + low pub count) we skip the entire enrichment for that slug.
//
// Produces:
//   src/data/researchers-enriched.ts    — new file with ORCID / affiliation / pubCount / citedBy added
//   scripts/merge-report.md             — summary of what got merged, what got skipped

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const IN_TS = path.join(ROOT, "src/data/researchers.ts");
const IN_JSON = path.join(__dirname, "enrichment.json");
const OUT_TS = path.join(ROOT, "src/data/researchers.ts"); // overwrite in place
const OUT_REPORT = path.join(__dirname, "merge-report.md");

const MIN_PUB_COUNT = 10; // below this, treat as low-confidence and skip

function escapeString(s) {
  if (s == null) return "undefined";
  return JSON.stringify(s);
}

function fmtEntry(r) {
  const parts = [
    `slug: ${escapeString(r.slug)}`,
    `name: ${escapeString(r.name)}`,
    `country: ${escapeString(r.country)}`,
    `focus: ${escapeString(r.focus)}`,
    `model: ${escapeString(r.model)}`,
  ];
  if (r.orcid) parts.push(`orcid: ${escapeString(r.orcid)}`);
  if (r.openAlexId) parts.push(`openAlexId: ${escapeString(r.openAlexId)}`);
  if (r.affiliation) parts.push(`affiliation: ${escapeString(r.affiliation)}`);
  if (typeof r.pubCount === "number") parts.push(`pubCount: ${r.pubCount}`);
  if (typeof r.citedBy === "number") parts.push(`citedBy: ${r.citedBy}`);
  return `  { ${parts.join(", ")} },`;
}

// Parse the original researchers.ts preserving order + country comments
async function parseResearchers(src) {
  // Capture lines that are either country comments (// Country) or entry objects
  const lines = src.split("\n");
  const entries = [];
  let currentCountry = null;
  let header = [];
  let footer = [];
  let phase = "header";

  for (const line of lines) {
    if (phase === "header") {
      header.push(line);
      if (line.includes("export const RESEARCHERS")) {
        phase = "entries";
      }
      continue;
    }
    if (phase === "entries") {
      if (line.match(/^\s*\/\/\s*(.+)$/)) {
        const c = line.match(/^\s*\/\/\s*(.+?)\s*$/)?.[1];
        if (c && !c.startsWith("Founder")) {
          entries.push({ type: "comment", text: line });
          continue;
        }
        if (c?.startsWith("Founder")) {
          entries.push({ type: "comment", text: line });
          continue;
        }
      }
      // Match entries regardless of whether they already have enrichment fields
      // (orcid, openAlexId, affiliation, pubCount, citedBy appended). We only
      // extract the 5 core fields and reapply enrichment from enrichment.json
      // during this merge pass.
      const m = line.match(/\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*country:\s*"([^"]+)",\s*focus:\s*"([^"]+)",\s*model:\s*"([^"]+)"(?:\s*,[^}]*)?\s*\}/);
      if (m) {
        entries.push({ type: "entry", slug: m[1], name: m[2], country: m[3], focus: m[4], model: m[5] });
        continue;
      }
      if (line.trim() === "];") {
        phase = "footer";
        footer.push(line);
        continue;
      }
      if (line.trim() === "" && entries.length && entries[entries.length - 1].type === "entry") {
        // blank separator — ignore (we'll regenerate)
        continue;
      }
    }
    if (phase === "footer") {
      footer.push(line);
    }
  }
  return { header: header.join("\n"), entries, footer: footer.join("\n") };
}

async function main() {
  const [tsSrc, jsonSrc] = await Promise.all([
    fs.readFile(IN_TS, "utf8"),
    fs.readFile(IN_JSON, "utf8"),
  ]);
  const enrichment = JSON.parse(jsonSrc);
  const { header, entries, footer } = await parseResearchers(tsSrc);

  const originalType = `export type Researcher = {
  slug: string;
  name: string;
  country: string;
  focus: string;
  model: string;
  orcid?: string;
  openAlexId?: string;
  affiliation?: string;
  pubCount?: number;
  citedBy?: number;
};`;

  const report = [];
  let merged = 0;
  let skippedLowQ = 0;
  let noData = 0;

  const out = [];
  out.push(`export type Researcher = {`);
  out.push(`  slug: string;`);
  out.push(`  name: string;`);
  out.push(`  country: string;`);
  out.push(`  focus: string;`);
  out.push(`  model: string;`);
  out.push(`  orcid?: string;`);
  out.push(`  openAlexId?: string;`);
  out.push(`  affiliation?: string;`);
  out.push(`  pubCount?: number;`);
  out.push(`  citedBy?: number;`);
  out.push(`};`);
  out.push("");
  out.push(`// Source: curated list from https://geront.org/biogerontologists/`);
  out.push(`// Enriched: ORCID, affiliation, publication count, and citations auto-fetched from`);
  out.push(`// OpenAlex (https://openalex.org). Low-confidence matches (pubCount < ${MIN_PUB_COUNT})`);
  out.push(`// are skipped so wrong-person fields don't leak in.`);
  out.push(`export const RESEARCHERS: Researcher[] = [`);

  for (const e of entries) {
    if (e.type === "comment") {
      out.push(`  ${e.text.trim()}`);
      continue;
    }
    const enr = enrichment[e.slug];
    const base = {
      slug: e.slug,
      name: e.name,
      country: e.country,
      focus: e.focus,
      model: e.model,
    };

    if (!enr || enr.error) {
      noData++;
      out.push(fmtEntry(base));
      continue;
    }
    const pubs = enr.pubCount ?? 0;
    if (pubs < MIN_PUB_COUNT && !enr.orcid) {
      skippedLowQ++;
      report.push(`- ⚠️ skipped low-quality: **${e.name}** → matched \`${enr.displayName}\` (${pubs} pubs, no ORCID)`);
      out.push(fmtEntry(base));
      continue;
    }
    merged++;
    const enrichedEntry = {
      ...base,
      orcid: enr.orcid || undefined,
      openAlexId: enr.openAlexId || undefined,
      affiliation: enr.affiliation || undefined,
      pubCount: typeof enr.pubCount === "number" ? enr.pubCount : undefined,
      citedBy: typeof enr.citedBy === "number" ? enr.citedBy : undefined,
    };
    out.push(fmtEntry(enrichedEntry));
  }

  out.push(`];`);
  out.push("");

  await fs.writeFile(OUT_TS, out.join("\n"));

  const totalEntries = entries.filter((x) => x.type === "entry").length;
  const reportContent = [
    `# Enrichment merge report — ${new Date().toISOString().slice(0, 10)}\n`,
    `Of ${totalEntries} researchers in the curated list:`,
    `- ✅ **${merged}** merged with OpenAlex data (ORCID / affiliation / pub count)`,
    `- 🚫 **${skippedLowQ}** low-quality matches skipped (pubCount < ${MIN_PUB_COUNT} and no ORCID)`,
    `- ⚪ **${noData}** without any OpenAlex result\n`,
    `## Skipped low-quality matches (manually review if needed)\n`,
    ...report,
  ].join("\n");
  await fs.writeFile(OUT_REPORT, reportContent);

  console.log(`Merged ${merged}, skipped-low-quality ${skippedLowQ}, no-data ${noData} of ${totalEntries} total`);
  console.log(`Wrote ${OUT_TS}`);
  console.log(`Wrote ${OUT_REPORT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
