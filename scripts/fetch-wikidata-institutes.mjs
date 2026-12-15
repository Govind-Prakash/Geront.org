// Fetch aging research institutes from Wikidata via SPARQL.
// Query: entities that are instance of (P31) research institute / organization
// AND whose field of work (P101) or main subject (P921) is ageing / gerontology
// / senescence / longevity / biogerontology.
//
// Also pulls coordinates (P625) and country (P17) when available.
//
// Output: scripts/candidate-institutes-wikidata.json — for manual review
// before merging into src/data/institutes.ts.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const INSTITUTES_TS = path.join(ROOT, "src/data/institutes.ts");
const OUT_JSON = path.join(__dirname, "candidate-institutes-wikidata.json");

const USER_AGENT = "GerontInstituteFetcher/1.0 (https://geront.org; hello@geront.org)";

// SPARQL query: organizations related to ageing / gerontology /
// biogerontology, with coordinates when available.
//
// Correct Wikidata IDs (verified via wbsearchentities):
//   Q10387     — gerontology
//   Q30751175  — biogerontology
//   Q332154    — ageing
//
// The entity must also be some flavour of research institute /
// research organization / foundation / center.
const SPARQL = `
SELECT DISTINCT ?item ?itemLabel ?coord ?countryLabel ?description WHERE {
  {
    { ?item wdt:P101 wd:Q10387 . }       # field of work = gerontology
    UNION { ?item wdt:P101 wd:Q30751175 . } # field of work = biogerontology
    UNION { ?item wdt:P101 wd:Q332154 . } # field of work = ageing
    UNION { ?item wdt:P921 wd:Q10387 . }  # main subject
    UNION { ?item wdt:P921 wd:Q30751175 . }
    UNION { ?item wdt:P921 wd:Q332154 . }
    UNION { ?item wdt:P366 wd:Q10387 . }  # has use
  }

  # Restrict to orgs — any of these instance-of chains
  {
    { ?item wdt:P31/wdt:P279* wd:Q31855 }      # research institute
    UNION { ?item wdt:P31/wdt:P279* wd:Q484652 } # international organization
    UNION { ?item wdt:P31/wdt:P279* wd:Q157031 } # foundation
    UNION { ?item wdt:P31/wdt:P279* wd:Q2659904 } # research centre
    UNION { ?item wdt:P31/wdt:P279* wd:Q43229 }  # organization
    UNION { ?item wdt:P31/wdt:P279* wd:Q875538 } # public university
    UNION { ?item wdt:P31/wdt:P279* wd:Q3918 }   # university
  }

  OPTIONAL { ?item wdt:P625 ?coord . }
  OPTIONAL { ?item wdt:P17 ?country . }
  OPTIONAL {
    ?item schema:description ?description .
    FILTER(LANG(?description) = "en")
  }

  SERVICE wikibase:label { bd:serviceParam wikibase:language "en" . }
}
LIMIT 300
`;

async function loadExistingInstitutes() {
  const src = await fs.readFile(INSTITUTES_TS, "utf8");
  const nameRe = /name:\s*"([^"]+)"/g;
  const names = new Set();
  for (const m of src.matchAll(nameRe)) names.add(m[1].toLowerCase());
  return names;
}

function normalize(s) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isDuplicate(candidate, existing) {
  const n = normalize(candidate);
  for (const ex of existing) {
    const en = normalize(ex);
    const ct = new Set(n.split(" "));
    const et = new Set(en.split(" "));
    let hits = 0;
    for (const t of ct) if (et.has(t)) hits++;
    if (hits / Math.min(ct.size, et.size) >= 0.6 && hits >= 2) return true;
  }
  return false;
}

// Parse "Point(lon lat)" → { lat, lng }
function parseCoord(wkt) {
  if (!wkt) return null;
  const m = wkt.match(/Point\(([-\d.]+)\s+([-\d.]+)\)/);
  if (!m) return null;
  return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
}

async function sparqlQuery(query) {
  const url = `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}&format=json`;
  const res = await fetch(url, {
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/sparql-results+json",
    },
  });
  if (!res.ok) throw new Error(`SPARQL ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function main() {
  const existing = await loadExistingInstitutes();
  console.log(`Loaded ${existing.size} existing institute names`);

  console.log("Running SPARQL query against Wikidata...");
  const json = await sparqlQuery(SPARQL);
  const results = json.results?.bindings || [];
  console.log(`Wikidata returned ${results.length} raw results`);

  const seen = new Set();
  const candidates = [];

  for (const r of results) {
    const name = r.itemLabel?.value;
    const qid = r.item?.value?.split("/").pop();
    if (!name || !qid) continue;
    if (seen.has(qid)) continue;
    seen.add(qid);
    if (isDuplicate(name, existing)) continue;

    const coord = parseCoord(r.coord?.value);
    const country = r.countryLabel?.value || "";
    const description = r.description?.value || "";

    candidates.push({
      qid,
      name,
      country,
      lat: coord?.lat ?? null,
      lng: coord?.lng ?? null,
      description,
    });
  }

  // Prefer entries with coordinates (we can show them on the map)
  candidates.sort((a, b) => {
    if (!!a.lat !== !!b.lat) return a.lat ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  await fs.writeFile(OUT_JSON, JSON.stringify(candidates, null, 2));
  console.log(`\n${candidates.length} new candidate institutes from Wikidata`);
  console.log(`With coords: ${candidates.filter((c) => c.lat).length}`);
  console.log(`\nTop 15:`);
  for (const c of candidates.slice(0, 15)) {
    console.log(
      `  ${c.name.padEnd(50).slice(0, 50)} ${c.country.padEnd(15).slice(0, 15)} ${c.lat ? "✓geo" : "·"}`
    );
  }
  console.log(`\nFull list: ${OUT_JSON}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
