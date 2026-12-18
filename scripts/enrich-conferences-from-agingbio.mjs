// Enrich conferences.ts with URLs, scope (notes), and regularity from
// agingbio.app. Same technique as companies: fetch one detail page, extract
// the full conferences RSC payload.
//
// Matches by slug first, then normalized name. For matched conferences,
// adds: url, scope (from notes), regularity, format (inferred from
// location), region, sourceUrl.
//
// Attribution: Karl Pfleger has given permission.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SEED = "https://agingbio.app/e/longevity-nation";

async function fetchAgingbioConferences() {
  const res = await fetch(SEED, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`agingbio HTTP ${res.status}`);
  const html = await res.text();

  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let raw = "";
  let m;
  while ((m = re.exec(html)) !== null) raw += m[1];
  const decoded = JSON.parse(`"${raw}"`);

  const idx = decoded.indexOf('"conferences":[{');
  if (idx < 0) throw new Error("conferences array not found");
  const bracket = decoded.indexOf("[", idx);
  let depth = 0, end = bracket, inStr = false, esc = false;
  for (let i = bracket; i < decoded.length; i++) {
    const ch = decoded[i];
    if (esc) { esc = false; continue; }
    if (ch === "\\") { esc = true; continue; }
    if (ch === '"') { inStr = !inStr; continue; }
    if (inStr) continue;
    if (ch === "[") depth++;
    else if (ch === "]") { depth--; if (depth === 0) { end = i; break; } }
  }
  return JSON.parse(decoded.slice(bracket, end + 1));
}

function normalize(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s*\(\s*(annual|international|20\d\d)[^)]*\)\s*/g, " ")
    .replace(/\b(the|conference|symposium|meeting|annual|international|workshop|20\d\d)\b/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

function detectFormat(location) {
  const l = (location || "").toLowerCase();
  if (/\bonline\b|\bvirtual\b|\bwebinar\b/.test(l)) return "virtual";
  if (/\bhybrid\b/.test(l)) return "hybrid";
  return "in-person";
}

async function main() {
  console.log("Fetching agingbio conferences…");
  const ab = await fetchAgingbioConferences();
  console.log(`  ${ab.length} conferences in agingbio`);

  const bySlug = new Map();
  const byNorm = new Map();
  for (const c of ab) {
    bySlug.set(c.slug, c);
    byNorm.set(normalize(c.name), c);
  }

  const filePath = path.join(ROOT, "src/data/conferences.ts");
  const src = await fs.readFile(filePath, "utf8");

  const entryRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"((?:[^"\\]|\\.)*)"[\s\S]*?\},/g;
  const ranges = [];
  let m;
  while ((m = entryRe.exec(src)) !== null) {
    ranges.push({ start: m.index, end: m.index + m[0].length, slug: m[1], name: m[2], text: m[0] });
  }
  console.log(`  ${ranges.length} conferences in src/data/conferences.ts`);

  let matched = 0;
  let withUrl = 0;
  const unmatched = [];
  const out = [];
  let cursor = 0;
  for (const r of ranges) {
    out.push(src.slice(cursor, r.start));
    let found = bySlug.get(r.slug) || byNorm.get(normalize(r.name));
    if (!found) {
      unmatched.push(r.slug);
      out.push(r.text);
      cursor = r.end;
      continue;
    }
    matched++;

    const fields = r.text.match(
      /slug:\s*"([^"]+)",\s*name:\s*"((?:[^"\\]|\\.)*)",\s*city:\s*"([^"]*)",\s*country:\s*"([^"]*)",\s*lat:\s*(-?[\d.]+),\s*lng:\s*(-?[\d.]+),\s*startDate:\s*"([^"]*)",\s*endDate:\s*"([^"]*)"/
    );
    if (!fields) {
      out.push(r.text);
      cursor = r.end;
      continue;
    }
    const [, slug, name, city, country, lat, lng, startDate, endDate] = fields;
    const url = found.url?.trim() || undefined;
    const scope = found.notes?.trim().replace(/^["']|["']$/g, "") || undefined;
    const regularity = found.regularity?.trim() || undefined;
    const format = detectFormat(found.location);
    const region = found.region?.trim() || undefined;
    const sourceUrl = `https://agingbio.app/e/${found.slug}`;

    if (url) withUrl++;

    const parts = [
      `slug: "${slug}"`,
      `name: ${JSON.stringify(name)}`,
      `city: ${JSON.stringify(city)}`,
      `country: ${JSON.stringify(country)}`,
      `lat: ${lat}`,
      `lng: ${lng}`,
      `startDate: ${JSON.stringify(startDate)}`,
      `endDate: ${JSON.stringify(endDate)}`,
    ];
    if (url) parts.push(`url: ${JSON.stringify(url)}`);
    if (scope) parts.push(`scope: ${JSON.stringify(scope)}`);
    if (regularity) parts.push(`regularity: ${JSON.stringify(regularity)}`);
    parts.push(`format: ${JSON.stringify(format)}`);
    if (region) parts.push(`region: ${JSON.stringify(region)}`);
    parts.push(`sourceUrl: ${JSON.stringify(sourceUrl)}`);

    out.push(`{ ${parts.join(", ")} },`);
    cursor = r.end;
  }
  out.push(src.slice(cursor));

  await fs.writeFile(filePath, out.join(""));

  console.log(`\nEnrichment:`);
  console.log(`  matched: ${matched}/${ranges.length}`);
  console.log(`  with URL: ${withUrl}`);
  console.log(`  unmatched: ${unmatched.length}`);
  if (unmatched.length) console.log(`  ${unmatched.join(", ")}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
