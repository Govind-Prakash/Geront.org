// Enrich companies.ts with real website URLs and metadata from agingbio.app.
//
// Approach: agingbio embeds the full companies dataset as an RSC payload in
// every detail page's HTML. One fetch gives us the entire 263-company array
// with url, modality, employeesLi, yearFounded, totalRaisedUsdM, isPublic,
// ticker, summary, and geo fields.
//
// Attribution: Karl Pfleger has given permission (per user confirmation).

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const SEED_URL = "https://agingbio.app/c/foxbio-was-antoxerene";

async function fetchAgingbioCompanies() {
  const res = await fetch(SEED_URL, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`agingbio HTTP ${res.status}`);
  const html = await res.text();

  // RSC chunks: self.__next_f.push([1, "<json fragment>"])
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let raw = "";
  let m;
  while ((m = re.exec(html)) !== null) raw += m[1];

  // The RSC chunks are contents of a JS double-quoted string literal. Their
  // escape sequences (\", \\, \n, \t, \uXXXX, \/) are all JSON-compatible, so
  // wrapping in quotes and JSON.parse gives us the real text.
  const decoded2 = JSON.parse(`"${raw}"`);

  const idx = decoded2.indexOf('"companies":[{');
  if (idx < 0) throw new Error("companies array not found in RSC payload");
  const bracketStart = decoded2.indexOf("[", idx);

  let depth = 0,
    end = bracketStart,
    inStr = false,
    esc = false;
  for (let i = bracketStart; i < decoded2.length; i++) {
    const ch = decoded2[i];
    if (esc) {
      esc = false;
      continue;
    }
    if (ch === "\\") {
      esc = true;
      continue;
    }
    if (ch === '"') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  const arrStr = decoded2.slice(bracketStart, end + 1);
  return JSON.parse(arrStr);
}

function normalize(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\(was [^)]+\)/g, "")
    .replace(/\b(inc|llc|ltd|corp|corporation|company|co|the|biosciences|bioscience|biotech|therapeutics|labs|lab|labs)\b/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function hostname(u) {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

async function main() {
  console.log("Fetching agingbio dataset…");
  const abCompanies = await fetchAgingbioCompanies();
  console.log(`  ${abCompanies.length} companies in agingbio`);

  // Build lookup maps: slug + normalized name
  const bySlug = new Map();
  const byNorm = new Map();
  for (const c of abCompanies) {
    bySlug.set(c.slug, c);
    byNorm.set(normalize(c.name), c);
  }

  const filePath = path.join(ROOT, "src", "data", "companies.ts");
  const src = await fs.readFile(filePath, "utf-8");

  // Parse entries with regex. Each entry starts with `  { slug: "..."` and ends `},`
  const entryRe = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)"[\s\S]*?\},/g;
  let match;
  const ranges = [];
  while ((match = entryRe.exec(src)) !== null) {
    ranges.push({
      start: match.index,
      end: match.index + match[0].length,
      slug: match[1],
      name: match[2],
      text: match[0],
    });
  }
  console.log(`  ${ranges.length} companies in src/data/companies.ts`);

  let matched = 0;
  let hasUrl = 0;
  let withModality = 0;
  const unmatched = [];

  const out = [];
  let cursor = 0;
  for (const r of ranges) {
    out.push(src.slice(cursor, r.start));
    const ab = bySlug.get(r.slug) || byNorm.get(normalize(r.name));
    if (!ab) {
      unmatched.push(r.slug);
      out.push(r.text);
      cursor = r.end;
      continue;
    }
    matched++;

    // Extract existing fields so we can replace the entry cleanly.
    const fieldRe =
      /slug:\s*"([^"]*)",\s*name:\s*"((?:[^"\\]|\\.)*)",\s*city:\s*"((?:[^"\\]|\\.)*)",\s*country:\s*"((?:[^"\\]|\\.)*)",\s*founded:\s*(\d+),\s*focus:\s*"((?:[^"\\]|\\.)*)",\s*stage:\s*"([^"]*)",\s*url:\s*"((?:[^"\\]|\\.)*)"/;
    const fm = r.text.match(fieldRe);
    if (!fm) {
      out.push(r.text);
      cursor = r.end;
      continue;
    }
    let [, slug, name, city, country, founded, focus, stage, existingUrl] = fm;

    // Backfill founded year when our value is 0 and agingbio has one.
    if (+founded === 0 && Number.isFinite(+ab.yearFounded) && +ab.yearFounded > 1900) {
      founded = String(+ab.yearFounded);
    }

    // Prefer an existing real URL over an agingbio-permalink or empty. Replace
    // agingbio permalinks with the real one from AB if available.
    const existingIsAgingbio = /agingbio\.app\//.test(existingUrl);
    let url = existingUrl;
    if ((!existingUrl || existingIsAgingbio) && ab.url) {
      url = ab.url.trim();
    }
    if (url) hasUrl++;

    const modality = ab.modalities?.trim() || undefined;
    if (modality) withModality++;
    const employees = Number.isFinite(+ab.employeesLi) ? +ab.employeesLi : undefined;
    const isPublic = ab.isPublic === true ? true : undefined;
    const ticker = (ab.ticker || ab.tickerAlt || "").trim() || undefined;
    const raisedUsdM = ab.totalRaisedUsdM ? Number(ab.totalRaisedUsdM) : undefined;
    const summary = (ab.summary || "").trim() || undefined;
    const sourceUrl = `https://agingbio.app/c/${ab.slug}`;

    const fields = [
      `slug: "${slug}"`,
      `name: ${JSON.stringify(name)}`,
      `city: ${JSON.stringify(city)}`,
      `country: ${JSON.stringify(country)}`,
      `founded: ${founded}`,
      `focus: ${JSON.stringify(focus)}`,
      `stage: "${stage}"`,
      `url: ${JSON.stringify(url || "")}`,
    ];
    if (modality) fields.push(`modality: ${JSON.stringify(modality)}`);
    if (employees !== undefined && employees > 0) fields.push(`employees: ${employees}`);
    if (isPublic) fields.push(`isPublic: true`);
    if (ticker) fields.push(`ticker: ${JSON.stringify(ticker)}`);
    if (raisedUsdM !== undefined && !Number.isNaN(raisedUsdM) && raisedUsdM > 0)
      fields.push(`raisedUsdM: ${raisedUsdM}`);
    if (summary) fields.push(`summary: ${JSON.stringify(summary)}`);
    fields.push(`sourceUrl: ${JSON.stringify(sourceUrl)}`);

    out.push(`{ ${fields.join(", ")} },`);
    cursor = r.end;
  }
  out.push(src.slice(cursor));

  await fs.writeFile(filePath, out.join(""));

  console.log(`\nEnrichment complete:`);
  console.log(`  matched:       ${matched}/${ranges.length}`);
  console.log(`  with url:      ${hasUrl}`);
  console.log(`  with modality: ${withModality}`);
  console.log(`  unmatched:     ${unmatched.length}`);
  if (unmatched.length <= 20) console.log(`  ${unmatched.join(", ")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
