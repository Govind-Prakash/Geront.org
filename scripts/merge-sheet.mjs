// Merge the curated Google Sheet (Website / Twitter / LinkedIn columns)
// into src/data/researchers.ts by name match. Only non-empty values
// overwrite; everything else is preserved.
//
// Usage:
//   # 1. Download sheet as CSV first:
//   curl -sL "https://docs.google.com/spreadsheets/d/<ID>/export?format=csv" \
//     -o /tmp/researchers-sheet.csv
//   # 2. Run:
//   node scripts/merge-sheet.mjs
//
// Produces:
//   src/data/researchers.ts         — updated in place
//   scripts/sheet-merge-report.md   — what matched, what didn't

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TS = path.join(ROOT, "src/data/researchers.ts");
const CSV = "/tmp/researchers-sheet.csv";
const REPORT = path.join(__dirname, "sheet-merge-report.md");

// Normalise names for matching: lowercase, strip accents/punctuation,
// then split into tokens, sort them, rejoin. This makes
// "Aubertin-Leheudre Mylene" === "Mylene Aubertin-Leheudre".
function normalise(s) {
  const stripped = s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip accent marks
    .replace(/[­‌‍‎‏]/g, "") // strip soft hyphens and zero-width chars (invisible)
    .replace(/[^a-z0-9\s-]/g, " "); // whatever's left non-alnum → word break
  const tokens = stripped
    .replace(/-/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 0)
    .sort();
  return tokens.join("");
}

// Parse CSV handling quoted fields with commas
function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(Boolean);
  const header = parseLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cells = parseLine(line);
    const row = {};
    header.forEach((h, i) => (row[h] = (cells[i] || "").trim()));
    return row;
  });
}

function parseLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"' && line[i + 1] === '"' && inQuotes) {
      cur += '"';
      i++;
    } else if (c === '"') {
      inQuotes = !inQuotes;
    } else if (c === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += c;
    }
  }
  out.push(cur);
  return out;
}

function cleanTwitter(raw) {
  if (!raw) return null;
  // Strip leading @ and whitespace, remove trailing BiDi marks
  const h = raw
    .replace(/[​-‏‪-‮⁦-⁩]/g, "")
    .trim()
    .replace(/^@/, "");
  if (!h) return null;
  // Ignore URL-style entries
  if (/^https?:/.test(h)) return h;
  return h; // return handle without @
}

function cleanUrl(raw) {
  if (!raw) return null;
  const url = raw.trim();
  if (!url) return null;
  if (/^https?:\/\//.test(url)) return url;
  if (/^(www\.|[a-z0-9-]+\.[a-z]{2,})/i.test(url)) return `https://${url}`;
  return null;
}

async function main() {
  const [tsSrc, csvSrc] = await Promise.all([
    fs.readFile(TS, "utf8"),
    fs.readFile(CSV, "utf8"),
  ]);
  const rows = parseCsv(csvSrc);
  console.log(`Loaded ${rows.length} sheet rows`);

  // Build name index: normalised name → sheet row
  const byName = new Map();
  for (const row of rows) {
    const name = row["Principal Investigator"];
    if (!name) continue;
    byName.set(normalise(name), row);
  }

  // For each researcher object in researchers.ts, inject extra fields.
  // Use a regex that grabs the full literal + name, so we can rewrite it.
  const entryRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"([^}]*)\}/g;
  let matched = 0;
  let noMatch = 0;
  const unmatchedNames = [];

  const updated = tsSrc.replace(entryRe, (full, slug, name, rest) => {
    const sheetRow = byName.get(normalise(name));
    if (!sheetRow) {
      noMatch++;
      unmatchedNames.push(name);
      return full;
    }
    matched++;

    const website = cleanUrl(sheetRow["Website"]);
    const twitter = cleanTwitter(sheetRow["Twitter"]);
    const linkedin = cleanUrl(sheetRow["Linkedin"]) || cleanUrl(sheetRow["LinkedIn"]);

    // Strip any existing website/twitter/linkedin from rest to avoid duplication
    let cleanRest = rest;
    cleanRest = cleanRest.replace(/,\s*website:\s*"[^"]*"/g, "");
    cleanRest = cleanRest.replace(/,\s*twitter:\s*"[^"]*"/g, "");
    cleanRest = cleanRest.replace(/,\s*linkedin:\s*"[^"]*"/g, "");

    const extras = [];
    if (website) extras.push(`website: ${JSON.stringify(website)}`);
    if (twitter) extras.push(`twitter: ${JSON.stringify(twitter)}`);
    if (linkedin) extras.push(`linkedin: ${JSON.stringify(linkedin)}`);

    if (!extras.length) return full;

    return `{ slug: "${slug}", name: "${name}"${cleanRest}, ${extras.join(", ")} }`;
  });

  // Also update the Researcher type to include new optional fields
  const typeSection = `export type Researcher = {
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
};`;
  const typedSrc = updated.replace(
    /export type Researcher = \{[\s\S]*?\};/,
    typeSection
  );

  await fs.writeFile(TS, typedSrc);

  const report = [
    `# Sheet merge report — ${new Date().toISOString().slice(0, 10)}\n`,
    `- ✅ Matched: **${matched}** researchers updated with Website / Twitter / LinkedIn`,
    `- ⚠️ Unmatched: **${noMatch}** researchers in researchers.ts had no sheet row`,
    `- 📄 Sheet total rows: ${rows.length}\n`,
    `## Unmatched researcher names (no row in sheet)\n`,
    ...unmatchedNames.map((n) => `- ${n}`),
  ].join("\n");
  await fs.writeFile(REPORT, report);

  console.log(`Matched: ${matched} · No match: ${noMatch}`);
  console.log(`Wrote ${TS}`);
  console.log(`Wrote ${REPORT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
