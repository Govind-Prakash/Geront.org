// Merge aging-biotech.com (agingbio.app) CSV exports into our data files.
// Scope: companies, conferences (upcoming only), databases, nonprofits.
// Attribution: Karl Pfleger has given permission (per user confirmation).

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PARENT = path.resolve(ROOT, "..");

const TODAY = "2026-12-18";

// -----------------------------------------------------------------------------
// CSV parsing — handles quoted fields with commas AND newlines inside quotes,
// strips BOM, handles escaped quotes.
// -----------------------------------------------------------------------------

function parseCsv(text) {
  // Strip BOM
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field);
        if (row.some((f) => f.length)) rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
  }
  if (field || row.length) {
    row.push(field);
    if (row.some((f) => f.length)) rows.push(row);
  }

  const header = rows[0].map((h) => h.trim());
  return rows.slice(1).map((r) => {
    const obj = {};
    header.forEach((h, i) => (obj[h] = (r[i] || "").trim()));
    return obj;
  });
}

// -----------------------------------------------------------------------------
// Utilities
// -----------------------------------------------------------------------------

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function normKey(s) {
  return s.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
}

function parseHQ(hq) {
  // Examples: "Israel", "Cambridge, UK", "San Francisco", "London"
  if (!hq) return { city: "", country: "" };
  const parts = hq.split(",").map((p) => p.trim());
  if (parts.length === 1) {
    // Probably a country (or a city). Country-like if in the list.
    const COUNTRIES = new Set([
      "USA", "US", "UK", "Germany", "France", "Netherlands", "Switzerland",
      "Israel", "Canada", "Australia", "Spain", "Italy", "Sweden", "Denmark",
      "Finland", "Norway", "Austria", "Belgium", "Ireland", "Portugal",
      "Japan", "China", "Korea", "Singapore", "India", "Brazil", "Chile",
      "Mexico", "Argentina", "Saudi Arabia", "Hong Kong", "Taiwan", "New Zealand",
    ]);
    if (COUNTRIES.has(parts[0])) return { city: "", country: parts[0] };
    return { city: parts[0], country: "" };
  }
  // Last part is usually country
  return {
    city: parts.slice(0, -1).join(", "),
    country: parts[parts.length - 1],
  };
}

function parseLocation(loc) {
  // Conference "Location" column examples:
  // "Cold Spring Harbor, New York, USA"
  // "Hôtel Aston La Scala, Nice, France"
  if (!loc) return { city: "", country: "" };
  const parts = loc.split(",").map((p) => p.trim());
  if (parts.length < 2) return { city: parts[0] || "", country: "" };
  return {
    city: parts[parts.length - 2],
    country: parts[parts.length - 1],
  };
}

function uniqSlug(wanted, existing) {
  if (!existing.has(wanted)) {
    existing.add(wanted);
    return wanted;
  }
  let i = 2;
  while (existing.has(`${wanted}-${i}`)) i++;
  const s = `${wanted}-${i}`;
  existing.add(s);
  return s;
}

// -----------------------------------------------------------------------------
// COMPANIES MERGE
// -----------------------------------------------------------------------------

async function mergeCompanies() {
  const csv = parseCsv(
    await fs.readFile(
      path.join(PARENT, "aging-biotech-companies-2026-12-16.csv"),
      "utf8"
    )
  );
  const tsPath = path.join(ROOT, "src/data/companies.ts");
  const tsSrc = await fs.readFile(tsPath, "utf8");

  // Index existing by normalised name
  const existingNames = new Map();
  const existingSlugs = new Set();
  const nameRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"/g;
  for (const m of tsSrc.matchAll(nameRe)) {
    existingSlugs.add(m[1]);
    existingNames.set(normKey(m[2]), { slug: m[1], name: m[2] });
  }

  const additions = [];
  for (const row of csv) {
    const rawName = (row.Company || "").replace(/\s*\n\s*/g, " ").trim();
    if (!rawName) continue;
    // Strip "(was X)" / "(fka X)" from name, keep as formerName.
    const wasMatch = rawName.match(/^(.+?)\s*\((?:was|fka|formerly)\s+([^)]+)\)\s*$/i);
    const name = wasMatch ? wasMatch[1].trim() : rawName;
    const formerName = wasMatch ? wasMatch[2].trim() : null;
    if (existingNames.has(normKey(name))) continue;

    const { city, country } = parseHQ(row.HQ || "");
    const slug = uniqSlug(slugify(name), existingSlugs);
    const stage = (row.Stage || "").trim();
    const hallmark = (row.Hallmark || "").trim();
    const raised = (row.Raised || "").trim();
    const permalink = (row.Permalink || "").trim();

    additions.push({
      slug,
      name,
      formerName,
      city,
      country: country || "—",
      stage: mapStage(stage),
      focus: hallmark || "Aging-focused biotech",
      raised: raised ? parseFloat(raised) : null,
      permalink,
    });
  }

  console.log(`Companies: existing ${existingNames.size}, adding ${additions.length}`);

  // Append to companies.ts, keeping the array close
  const insertion = additions.map(
    (c) =>
      `  { slug: "${c.slug}", name: ${JSON.stringify(c.name)}${c.formerName ? `, formerName: ${JSON.stringify(c.formerName)}` : ""}, city: ${JSON.stringify(c.city || "—")}, country: ${JSON.stringify(c.country)}, founded: 0, focus: ${JSON.stringify(c.focus)}, stage: ${JSON.stringify(c.stage)}, url: ${JSON.stringify(c.permalink)} },`
  );
  const newSrc = tsSrc.replace(
    /];\s*$/,
    `\n  // Added from agingbio.app (used with permission from Karl Pfleger)\n${insertion.join("\n")}\n];\n`
  );
  await fs.writeFile(tsPath, newSrc);
  return additions.length;
}

function mapStage(s) {
  const lower = s.toLowerCase();
  if (lower.includes("clinical")) return "Clinical";
  if (lower.includes("pre-clinical") || lower.includes("preclinical")) return "Preclinical";
  if (lower.includes("platform")) return "Platform";
  return "Discovery";
}

// -----------------------------------------------------------------------------
// CONFERENCES MERGE
// -----------------------------------------------------------------------------

async function mergeConferences() {
  const csv = parseCsv(
    await fs.readFile(
      path.join(PARENT, "aging-biotech-conferences-2026-12-16.csv"),
      "utf8"
    )
  );
  const tsPath = path.join(ROOT, "src/data/conferences.ts");
  const tsSrc = await fs.readFile(tsPath, "utf8");

  const existingNames = new Set();
  const existingSlugs = new Set();
  const nameRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"/g;
  for (const m of tsSrc.matchAll(nameRe)) {
    existingSlugs.add(m[1]);
    existingNames.add(normKey(m[2]));
  }

  const additions = [];
  for (const row of csv) {
    const name = (row.Conference || "").trim();
    if (!name) continue;
    if (existingNames.has(normKey(name))) continue;

    const startDate = (row.Starts || "").trim();
    const endDate = (row.Ends || "").trim();
    // Only upcoming or current (within last month)
    if (!endDate || endDate < "2026-11-01") continue;

    const { city, country } = parseLocation(row.Location || "");
    const slug = uniqSlug(slugify(name), existingSlugs);
    additions.push({
      slug,
      name,
      city: city || "—",
      country: country || "—",
      lat: 0,
      lng: 0,
      startDate,
      endDate,
    });
  }

  console.log(`Conferences: existing ${existingNames.size}, adding ${additions.length} (upcoming only)`);

  const insertion = additions.map(
    (c) =>
      `  { slug: "${c.slug}", name: ${JSON.stringify(c.name)}, city: ${JSON.stringify(c.city)}, country: ${JSON.stringify(c.country)}, lat: ${c.lat}, lng: ${c.lng}, startDate: ${JSON.stringify(c.startDate)}, endDate: ${JSON.stringify(c.endDate)} },`
  );
  const newSrc = tsSrc.replace(
    /];\s*$/,
    `\n  // Added from agingbio.app (used with permission from Karl Pfleger)\n${insertion.join("\n")}\n];\n`
  );
  await fs.writeFile(tsPath, newSrc);
  return additions.length;
}

// -----------------------------------------------------------------------------
// DATABASES MERGE
// -----------------------------------------------------------------------------

async function mergeDatabases() {
  const csv = parseCsv(
    await fs.readFile(
      path.join(PARENT, "aging-biotech-databases-2026-12-16.csv"),
      "utf8"
    )
  );
  const tsPath = path.join(ROOT, "src/data/datasets.ts");
  const tsSrc = await fs.readFile(tsPath, "utf8");

  const existingNames = new Set();
  const existingSlugs = new Set();
  const nameRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"/g;
  for (const m of tsSrc.matchAll(nameRe)) {
    existingSlugs.add(m[1]);
    existingNames.add(normKey(m[2]));
  }

  const additions = [];
  for (const row of csv) {
    const name = (row.Database || "").trim();
    if (!name) continue;
    if (existingNames.has(normKey(name))) continue;

    const contents = (row.Contents || "").trim().slice(0, 240);
    const maintainer = (row.Maintainer || "").trim();
    const access = mapAccess((row.Access || "").trim());
    const permalink = (row.Permalink || "").trim();

    const slug = uniqSlug(slugify(name), existingSlugs);
    additions.push({
      slug,
      name,
      modality: contents || "—",
      sampleSize: maintainer || "—",
      access,
      focus: contents || "Aging data",
      url: permalink,
    });
  }

  console.log(`Databases: existing ${existingNames.size}, adding ${additions.length}`);

  const insertion = additions.map(
    (d) =>
      `  { slug: "${d.slug}", name: ${JSON.stringify(d.name)}, modality: ${JSON.stringify(d.modality)}, sampleSize: ${JSON.stringify(d.sampleSize)}, access: ${JSON.stringify(d.access)}, focus: ${JSON.stringify(d.focus)}, url: ${JSON.stringify(d.url)} },`
  );
  const newSrc = tsSrc.replace(
    /];\s*$/,
    `\n  // Added from agingbio.app (used with permission from Karl Pfleger)\n${insertion.join("\n")}\n];\n`
  );
  await fs.writeFile(tsPath, newSrc);
  return additions.length;
}

function mapAccess(a) {
  const lower = a.toLowerCase();
  if (lower.includes("open") || lower.includes("public") || lower.includes("free")) return "Open";
  if (lower.includes("controlled") || lower.includes("restricted") || lower.includes("dbgap")) return "Controlled";
  if (lower.includes("application") || lower.includes("request") || lower.includes("apply")) return "Application";
  return "Mixed";
}

// -----------------------------------------------------------------------------
// NONPROFITS MERGE (into institutes with type="nonprofit")
// -----------------------------------------------------------------------------

async function mergeNonprofits() {
  const csv = parseCsv(
    await fs.readFile(
      path.join(PARENT, "aging-biotech-nonprofits-2026-12-16.csv"),
      "utf8"
    )
  );
  const tsPath = path.join(ROOT, "src/data/institutes.ts");
  const tsSrc = await fs.readFile(tsPath, "utf8");

  // First, extend the Institute type to include "nonprofit"
  let out = tsSrc.replace(
    /type\?\:\s*"academic"\s*\|\s*"industry"\s*\|\s*"government";/,
    `type?: "academic" | "industry" | "government" | "nonprofit";`
  );

  const existingNames = new Set();
  const existingSlugs = new Set();
  const nameRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"/g;
  for (const m of out.matchAll(nameRe)) {
    existingSlugs.add(m[1]);
    existingNames.add(normKey(m[2]));
  }

  const additions = [];
  for (const row of csv) {
    const name = (row.Organisation || "").trim();
    if (!name) continue;
    if (existingNames.has(normKey(name))) continue;

    const { city, country } = parseHQ(row.HQ || "");
    const slug = uniqSlug(slugify(name), existingSlugs);
    additions.push({
      slug,
      name,
      city: city || "—",
      country: country || "—",
      lat: 0,
      lng: 0,
    });
  }

  console.log(`Nonprofits (as institutes): existing ${existingNames.size}, adding ${additions.length}`);

  const insertion = additions.map(
    (n) =>
      `  { slug: "${n.slug}", name: ${JSON.stringify(n.name)}, city: ${JSON.stringify(n.city)}, country: ${JSON.stringify(n.country)}, lat: ${n.lat}, lng: ${n.lng}, type: "nonprofit" },`
  );
  out = out.replace(
    /];\s*$/,
    `\n  // Nonprofit research orgs + foundations from agingbio.app\n${insertion.join("\n")}\n];\n`
  );
  await fs.writeFile(tsPath, out);
  return additions.length;
}

// -----------------------------------------------------------------------------
// MAIN
// -----------------------------------------------------------------------------

async function main() {
  console.log(`Merging agingbio.app CSVs (as of ${TODAY})\n`);
  const comp = await mergeCompanies();
  const conf = await mergeConferences();
  const dbs = await mergeDatabases();
  const np = await mergeNonprofits();
  console.log(
    `\nTotal additions: ${comp} companies · ${conf} conferences · ${dbs} databases · ${np} nonprofits`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
