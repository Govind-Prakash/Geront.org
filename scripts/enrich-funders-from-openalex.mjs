// Backfill src/data/funding.ts with real aging-research funders from
// OpenAlex. Query /works grouped by funders.id filtered to our 7 aging
// topics to find who actually funds aging papers; then fetch each funder's
// metadata via /funders/{id}.
//
// Preserves the existing 10 hand-curated entries (does not overwrite).

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/funding.ts");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = "hello@geront.org";
const TOPIC_FILTER = "T10676|T10937|T11265|T11051|T10587|T10397|T12811";
const MIN_WORKS = 100;
const TOP_N = 100;
const COUNTRY_MAP = {
  US: "USA", GB: "UK", CN: "China", JP: "Japan", DE: "Germany", FR: "France",
  IT: "Italy", ES: "Spain", NL: "Netherlands", BE: "Belgium", CH: "Switzerland",
  AT: "Austria", SE: "Sweden", NO: "Norway", DK: "Denmark", FI: "Finland",
  PT: "Portugal", IE: "Ireland", KR: "South Korea", HK: "Hong Kong", TW: "Taiwan",
  IN: "India", IL: "Israel", AU: "Australia", NZ: "New Zealand", CA: "Canada",
  BR: "Brazil", MX: "Mexico", AR: "Argentina", CL: "Chile", RU: "Russia",
  PL: "Poland", CZ: "Czechia", GR: "Greece", TR: "Turkey", EG: "Egypt",
  ZA: "South Africa", SG: "Singapore", TH: "Thailand", MY: "Malaysia", ID: "Indonesia",
};

async function apiFetch(url) {
  const headers = { "User-Agent": `geront-funders (mailto:${MAILTO})` };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`OpenAlex ${res.status} for ${url}`);
  return res.json();
}

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function main() {
  console.log("Grouping aging works by funder…");
  const groupUrl = `https://api.openalex.org/works?filter=topics.id:${TOPIC_FILTER}&group_by=funders.id&per_page=${TOP_N}&mailto=${MAILTO}`;
  const g = await apiFetch(groupUrl);
  const topFunders = (g.group_by || [])
    .filter((x) => x.key && x.count >= MIN_WORKS && !x.key.includes("unknown"))
    .slice(0, TOP_N);
  console.log(`  ${topFunders.length} funders with ≥${MIN_WORKS} aging works`);

  const ids = topFunders.map((x) => x.key.replace("https://openalex.org/", ""));

  console.log("Batch-fetching funder details…");
  const funders = new Map();
  for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const url = `https://api.openalex.org/funders?filter=ids.openalex:${batch.join("|")}&select=id,display_name,alternate_titles,country_code,homepage_url,description,summary_stats,awards_count,works_count&per_page=100&mailto=${MAILTO}`;
    const r = await apiFetch(url);
    for (const f of r.results || []) {
      funders.set(f.id.replace("https://openalex.org/", ""), f);
    }
    await new Promise((res) => setTimeout(res, 150));
  }
  console.log(`  fetched metadata for ${funders.size}`);

  // Attach aging-works count
  for (const t of topFunders) {
    const id = t.key.replace("https://openalex.org/", "");
    const f = funders.get(id);
    if (f) f.agingWorksCount = t.count;
  }

  // Load existing file to preserve curated entries
  const src = await fs.readFile(FILE, "utf8");
  const curatedMatch = src.match(/export const FUNDING: FundingProgram\[\] = \[([\s\S]*?)\n\];/);
  if (!curatedMatch) throw new Error("couldn't find existing FUNDING array");
  const curatedBody = curatedMatch[1];
  // Extract existing slugs so we don't duplicate
  const existingSlugs = new Set([...curatedBody.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]));
  const existingNames = new Set(
    [...curatedBody.matchAll(/name:\s*"([^"]+)"/g)].map((m) => m[1].toLowerCase())
  );
  console.log(`  existing curated: ${existingSlugs.size} entries`);

  // Build new entries for funders not already in our curated list
  const takenSlugs = new Set(existingSlugs);
  const newEntries = [];
  for (const [id, f] of funders) {
    if (!f.display_name) continue;
    const lc = f.display_name.toLowerCase();
    if (existingNames.has(lc)) continue;
    // Try alternate titles for duplicate detection
    const alts = (f.alternate_titles || []).map((t) => t.toLowerCase());
    if (alts.some((a) => existingNames.has(a))) continue;
    let slug = slugify(f.display_name);
    let i = 2;
    while (takenSlugs.has(slug)) slug = `${slugify(f.display_name)}-${i++}`;
    takenSlugs.add(slug);
    const region = COUNTRY_MAP[f.country_code] || f.country_code || "—";
    const entry = {
      slug,
      name: f.display_name,
      funder: region,
      region,
      typicalAward: f.awards_count ? `${f.awards_count.toLocaleString()} grants tracked` : "—",
      scope: f.description || `Funded ${(f.agingWorksCount || 0).toLocaleString()} papers in aging-topic corpus`,
      url: f.homepage_url || undefined,
    };
    newEntries.push(entry);
  }
  console.log(`  ${newEntries.length} new funders to add`);

  // Sort new entries by aging-works count desc (highest-impact first)
  newEntries.sort((a, b) => {
    // Strip comma from grants_count for sort fallback
    const aC = funders.get([...funders.entries()].find(([_, f]) => f.display_name === a.name)?.[0])?.agingWorksCount || 0;
    const bC = funders.get([...funders.entries()].find(([_, f]) => f.display_name === b.name)?.[0])?.agingWorksCount || 0;
    return bC - aC;
  });

  const insertion = newEntries
    .map((e) => {
      const parts = Object.entries(e)
        .filter(([, v]) => v !== undefined)
        .map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
      return `  { ${parts.join(", ")} },`;
    })
    .join("\n");

  const newSrc = src.replace(
    /];\s*$/,
    `\n  // Added from OpenAlex /funders filtered to aging-topic corpus.\n${insertion}\n];\n`
  );
  await fs.writeFile(FILE, newSrc);
  console.log(`\nWrote ${newEntries.length} new funders.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
