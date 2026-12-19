// For institutes with missing coords (city="—" or lat:0,lng:0), try to
// enrich from agingbio.app/np RSC payload; then geocode via OSM Nominatim.
//
// Attribution: Karl Pfleger has given permission for agingbio data use.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/institutes.ts");
const SEED = "https://agingbio.app/np/2060-life";
const UA = "geront.org/1.0 (hello@geront.org)";

async function fetchAgingbioNonprofits() {
  const res = await fetch(SEED, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let raw = "";
  let m;
  while ((m = re.exec(html)) !== null) raw += m[1];
  const dec = JSON.parse(`"${raw}"`);
  const idx = dec.indexOf('"nonprofits":[{');
  const bracket = dec.indexOf("[", idx);
  let depth = 0, end = bracket, inStr = false, esc = false;
  for (let i = bracket; i < dec.length; i++) {
    const ch = dec[i];
    if (esc) { esc = false; continue; }
    if (ch === "\\") { esc = true; continue; }
    if (ch === '"') { inStr = !inStr; continue; }
    if (inStr) continue;
    if (ch === "[") depth++;
    else if (ch === "]") { depth--; if (depth === 0) { end = i; break; } }
  }
  return JSON.parse(dec.slice(bracket, end + 1));
}

function normSlug(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function geocode(city, country) {
  const q = `${city}, ${country}`;
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) return null;
  const arr = await res.json();
  if (!arr.length) return null;
  return { lat: +arr[0].lat, lng: +arr[0].lon };
}

const COUNTRY_MAP = {
  USA: "USA", UK: "UK", US: "USA", GB: "UK",
};

async function main() {
  console.log("Fetching agingbio nonprofits…");
  const ab = await fetchAgingbioNonprofits();
  console.log(`  ${ab.length} nonprofits total`);

  const bySlug = new Map();
  const byNormSlug = new Map();
  const byName = new Map();
  for (const n of ab) {
    if (!n.slug || !n.name) continue;
    bySlug.set(n.slug, n);
    byNormSlug.set(normSlug(n.slug), n);
    byName.set(n.name.toLowerCase(), n);
  }

  let src = await fs.readFile(FILE, "utf8");
  // Match entries with lat: 0, lng: 0
  const entryRe =
    /\{\s*slug:\s*"([^"]+)",\s*name:\s*"((?:[^"\\]|\\.)*)",\s*city:\s*"([^"]*)",\s*country:\s*"([^"]*)",\s*lat:\s*0,\s*lng:\s*0(?:,\s*type:\s*"([^"]*)")?\s*\},?/g;
  const targets = [];
  let m;
  while ((m = entryRe.exec(src)) !== null) {
    targets.push({ slug: m[1], name: m[2], raw: m[0], type: m[5] });
  }
  console.log(`  ${targets.length} institutes at (0,0) to try to fix`);

  let enriched = 0;
  let geocoded = 0;
  let stillUnknown = 0;

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    // Match by slug variations or by name (lowercase)
    const ab =
      bySlug.get(t.slug.replace(/^(nonprofit-|np-)/, "")) ||
      byNormSlug.get(normSlug(t.slug)) ||
      byName.get(t.name.toLowerCase());
    if (!ab || (!ab.geo && !ab.country)) {
      stillUnknown++;
      continue;
    }
    const city = ab.geo || ab.country;
    const country = ab.country || "—";
    const normalizedCountry = COUNTRY_MAP[country.toUpperCase()] || country;
    enriched++;
    // Geocode
    try {
      const coords = await geocode(city, country);
      if (!coords) { console.log(`  miss  ${t.name} (${city}, ${country})`); continue; }
      geocoded++;
      const updated = t.raw
        .replace(`city: "—"`, `city: "${city.replace(/"/g, '\\"')}"`)
        .replace(`country: "—"`, `country: "${normalizedCountry.replace(/"/g, '\\"')}"`)
        .replace(/lat:\s*0,\s*lng:\s*0/, `lat: ${coords.lat.toFixed(4)}, lng: ${coords.lng.toFixed(4)}`);
      src = src.replace(t.raw, updated);
      if ((i + 1) % 10 === 0 || i === targets.length - 1) {
        console.log(`  [${i + 1}/${targets.length}] ${t.name.padEnd(45).slice(0, 45)} → ${city}, ${normalizedCountry}`);
      }
    } catch (e) {
      console.log(`  err   ${t.name}: ${e.message}`);
    }
    // Nominatim rate limit: 1 req/sec
    await new Promise((r) => setTimeout(r, 1100));
  }

  await fs.writeFile(FILE, src);
  console.log(`\nDone. enriched=${enriched} geocoded=${geocoded} still-unknown=${stillUnknown}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
