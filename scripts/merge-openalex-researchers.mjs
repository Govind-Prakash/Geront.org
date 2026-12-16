// Merge OpenAlex-classified aging researchers with the hand-curated 363
// in src/data/researchers.ts, producing researchers-data.json + a thin
// researchers.ts that imports and re-exports it.
//
// Why JSON: with 5000+ entries, TypeScript hits "union type too complex"
// when parsing object literals for a typed array. Importing from JSON
// sidesteps the literal-union explosion.
//
// Join key priority:
//   1. orcid (both sides)
//   2. openAlexId
//   3. name match (fallback)

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TS = path.join(ROOT, "src/data/researchers.ts");
const JSON_OUT = path.join(ROOT, "src/data/researchers-data.json");
const CLASSIFIED = path.join(__dirname, "aging-researchers-classified.json");
const OUT_REPORT = path.join(__dirname, "openalex-merge-report.md");

const COUNTRY_NAMES = {
  US: "USA", GB: "UK", DE: "Germany", FR: "France", IT: "Italy",
  ES: "Spain", NL: "Netherlands", BE: "Belgium", CH: "Switzerland",
  AT: "Austria", DK: "Denmark", SE: "Sweden", NO: "Norway", FI: "Finland",
  IE: "Ireland", PT: "Portugal", GR: "Greece", CZ: "Czech Republic",
  PL: "Poland", HU: "Hungary", RO: "Romania", BG: "Bulgaria",
  RU: "Russia", UA: "Ukraine", IL: "Israel", TR: "Turkey",
  CN: "China", HK: "Hong Kong", TW: "Taiwan", JP: "Japan", KR: "South Korea",
  SG: "Singapore", IN: "India", TH: "Thailand", MY: "Malaysia", ID: "Indonesia",
  PH: "Philippines", VN: "Vietnam", AU: "Australia", NZ: "New Zealand",
  CA: "Canada", MX: "Mexico", BR: "Brazil", AR: "Argentina", CL: "Chile",
  CO: "Colombia", PE: "Peru", VE: "Venezuela", ZA: "South Africa",
  EG: "Egypt", NG: "Nigeria", KE: "Kenya", MA: "Morocco",
  SA: "Saudi Arabia", AE: "UAE", QA: "Qatar", IR: "Iran", PK: "Pakistan",
};

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

async function parseCurated() {
  // Read the previous researchers.ts BEFORE we overwrite it. If it's the
  // thin-wrapper form (just importing JSON), read from the JSON instead.
  let src;
  try {
    src = await fs.readFile(TS, "utf8");
  } catch {
    return [];
  }

  if (src.includes("researchers-data.json")) {
    try {
      const data = JSON.parse(await fs.readFile(JSON_OUT, "utf8"));
      return data;
    } catch {
      return [];
    }
  }

  const objectRe = /\{\s*slug:\s*"[^"]+"[^}]*\}/g;
  const out = [];
  for (const m of src.matchAll(objectRe)) {
    const literal = m[0];
    const r = {
      slug: literal.match(/slug:\s*"([^"]+)"/)?.[1],
      name: literal.match(/name:\s*"([^"]+)"/)?.[1],
      country: literal.match(/country:\s*"([^"]+)"/)?.[1],
      focus: literal.match(/focus:\s*"([^"]+)"/)?.[1],
      model: literal.match(/model:\s*"([^"]+)"/)?.[1],
      orcid: literal.match(/orcid:\s*"([^"]+)"/)?.[1] || undefined,
      openAlexId: literal.match(/openAlexId:\s*"([^"]+)"/)?.[1] || undefined,
      affiliation: literal.match(/affiliation:\s*"([^"]+)"/)?.[1] || undefined,
      pubCount: parseInt(literal.match(/pubCount:\s*(\d+)/)?.[1] || "", 10) || undefined,
      citedBy: parseInt(literal.match(/citedBy:\s*(\d+)/)?.[1] || "", 10) || undefined,
      website: literal.match(/website:\s*"([^"]+)"/)?.[1] || undefined,
      twitter: literal.match(/twitter:\s*"([^"]+)"/)?.[1] || undefined,
      linkedin: literal.match(/linkedin:\s*"([^"]+)"/)?.[1] || undefined,
      photo: literal.match(/photo:\s*"([^"]+)"/)?.[1] || undefined,
    };
    if (r.slug && r.name) out.push(r);
  }
  return out;
}

function mostRecentInst(oa) {
  return {
    name: oa.institutions?.[0] || null,
    country: oa.countries?.[0] || null,
  };
}

function clean(obj) {
  // Drop undefined so JSON stays compact
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== null) out[k] = v;
  }
  return out;
}

async function main() {
  const classified = JSON.parse(await fs.readFile(CLASSIFIED, "utf8"));
  const curated = await parseCurated();

  console.log(`Curated (hand-maintained): ${curated.length}`);
  console.log(`OpenAlex classified aging researchers: ${classified.length}`);

  const byOrcid = new Map();
  const byOAId = new Map();
  const byName = new Map();
  for (const c of curated) {
    if (c.orcid) byOrcid.set(c.orcid, c);
    if (c.openAlexId) byOAId.set(c.openAlexId, c);
    byName.set(c.name.toLowerCase().replace(/[^a-z0-9]/g, ""), c);
  }

  const newEntries = [];
  let matchedCount = 0;
  let newCount = 0;

  for (const oa of classified) {
    const name = oa.name || "";
    const nameKey = name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const match =
      (oa.orcid && byOrcid.get(oa.orcid)) ||
      byOAId.get(oa.id) ||
      byName.get(nameKey);

    if (match) {
      match.isPI = oa.isPI;
      match.piScore = oa.piScore;
      match.agingPaperCount = oa.agingPaperCount;
      match.careerSpanYears = oa.careerSpanYears;
      if (!match.openAlexId) match.openAlexId = oa.id;
      if (!match.orcid && oa.orcid) match.orcid = oa.orcid;
      matchedCount++;
    } else {
      const inst = mostRecentInst(oa);
      const countryCode = inst.country;
      const country = countryCode
        ? COUNTRY_NAMES[countryCode] || countryCode
        : "Unknown";
      let slug = slugify(name);
      if (
        curated.some((c) => c.slug === slug) ||
        newEntries.some((e) => e.slug === slug)
      ) {
        slug = `${slug}-${oa.id.toLowerCase()}`;
      }
      newEntries.push({
        slug,
        name,
        country,
        focus: "Aging research",
        model: "Various",
        orcid: oa.orcid || undefined,
        openAlexId: oa.id,
        affiliation: inst.name || undefined,
        pubCount: oa.agingPaperCount,
        citedBy: oa.papers?.reduce?.((s, p) => s + (p.citedBy || 0), 0) || undefined,
        isPI: oa.isPI,
        piScore: oa.piScore,
        agingPaperCount: oa.agingPaperCount,
        careerSpanYears: oa.careerSpanYears,
      });
      newCount++;
    }
  }

  for (const c of curated) {
    if (typeof c.isPI === "undefined") {
      c.isPI = true;
      c.piScore = 0.9;
    }
  }

  const all = [...curated, ...newEntries].map(clean);

  // Write the JSON data file
  await fs.writeFile(JSON_OUT, JSON.stringify(all));

  // Write a thin researchers.ts that re-exports from JSON
  const tsSource = `export type Researcher = {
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
  website?: string;
  twitter?: string;
  linkedin?: string;
  photo?: string;
  isPI?: boolean;
  piScore?: number;
  agingPaperCount?: number;
  careerSpanYears?: number;
};

// Hand-curated entries from geront.org/biogerontologists, enriched with
// ORCID + OpenAlex affiliation + sheet metadata (website, Twitter) +
// Wikipedia photos. Additional entries auto-pulled from OpenAlex via
// scripts/crawl-aging-works → aggregate → classify pipeline:
// aging researcher = ≥5 papers in dedicated aging journals;
// PI = career span ≥8y AND last-author ratio on recent papers ≥35%.
//
// Data lives in researchers-data.json to sidestep TypeScript's
// "union type too complex" error with 5000+ literal objects.
import data from "./researchers-data.json";

export const RESEARCHERS = data as Researcher[];
`;
  await fs.writeFile(TS, tsSource);

  console.log(`\nMatched (OpenAlex row enriched existing curated): ${matchedCount}`);
  console.log(`New (OpenAlex-only, auto-generated): ${newCount}`);
  console.log(`Curated-only (no OpenAlex match): ${curated.length - matchedCount}`);
  console.log(`\nTOTAL researchers: ${all.length}`);
  console.log(`  PIs: ${all.filter((r) => r.isPI).length}`);
  console.log(`  Non-PIs: ${all.filter((r) => r.isPI === false).length}`);
  console.log(`\nWrote ${TS}`);
  console.log(`Wrote ${JSON_OUT}`);

  const report = [
    `# OpenAlex merge report — ${new Date().toISOString().slice(0, 10)}`,
    ``,
    `- Curated entries loaded: ${curated.length}`,
    `- OpenAlex classified aging researchers: ${classified.length}`,
    `- OpenAlex rows matched to curated: ${matchedCount}`,
    `- OpenAlex-only new entries added: ${newCount}`,
    `- Curated-only (no OpenAlex aging publication): ${curated.length - matchedCount}`,
    ``,
    `## Totals`,
    `- Total researchers: ${all.length}`,
    `- PIs (isPI=true): ${all.filter((r) => r.isPI).length}`,
    `- Non-PIs (isPI=false): ${all.filter((r) => r.isPI === false).length}`,
  ].join("\n");
  await fs.writeFile(OUT_REPORT, report);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
