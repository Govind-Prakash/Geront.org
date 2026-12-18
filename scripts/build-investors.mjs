// Build src/data/investors.ts from CSV seed + agingbio.app enrichment.
//
// The CSV has only name/kind/portfolio count/permalink. Agingbio's
// /i/<slug> RSC payload has website, geo, focus, notable portfolio, etc.
// Result: merged investor records with everything agingbio exposes.
//
// Attribution: Karl Pfleger has given permission for agingbio data use.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "src/data/investors.ts");
const SEED = "https://agingbio.app/i/karl-pfleger";

async function fetchAgingbio() {
  const res = await fetch(SEED, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`agingbio HTTP ${res.status}`);
  const html = await res.text();
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let raw = "";
  let m;
  while ((m = re.exec(html)) !== null) raw += m[1];
  const dec = JSON.parse(`"${raw}"`);
  const idx = dec.indexOf('"investors":[{');
  if (idx < 0) throw new Error("investors array not found");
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
  console.log("Fetching agingbio investors…");
  const ab = await fetchAgingbio();
  console.log(`  ${ab.length} investors`);

  const KINDS = new Set(["vc", "angel", "corporate", "nonprofit", "family_office", "government-backed"]);
  const investors = ab
    .filter((i) => i.name && i.slug)
    .map((i) => {
      const kind = KINDS.has(i.kind) ? i.kind : "unknown";
      const out = {
        slug: i.slug,
        name: i.name,
        kind,
      };
      if (typeof i.companyCount === "number") out.companyCount = i.companyCount;
      if (i.website) out.website = i.website;
      if (i.focus) out.focus = i.focus;
      if (i.notable) out.notable = i.notable;
      if (i.geo) out.geo = i.geo;
      if (i.asOfYear) out.asOfYear = i.asOfYear;
      out.sourceUrl = `https://agingbio.app/i/${i.slug}`;
      return out;
    })
    .sort((a, b) => (b.companyCount || 0) - (a.companyCount || 0));

  const body = investors
    .map((i) => {
      const parts = [
        `slug: ${JSON.stringify(i.slug)}`,
        `name: ${JSON.stringify(i.name)}`,
        `kind: ${JSON.stringify(i.kind)}`,
      ];
      if (i.companyCount !== undefined) parts.push(`companyCount: ${i.companyCount}`);
      if (i.website) parts.push(`website: ${JSON.stringify(i.website)}`);
      if (i.focus) parts.push(`focus: ${JSON.stringify(i.focus)}`);
      if (i.notable) parts.push(`notable: ${JSON.stringify(i.notable)}`);
      if (i.geo) parts.push(`geo: ${JSON.stringify(i.geo)}`);
      if (i.asOfYear) parts.push(`asOfYear: ${i.asOfYear}`);
      if (i.sourceUrl) parts.push(`sourceUrl: ${JSON.stringify(i.sourceUrl)}`);
      return `  { ${parts.join(", ")} },`;
    })
    .join("\n");

  const src = `export type Investor = {
  slug: string;
  name: string;
  kind: "vc" | "angel" | "corporate" | "nonprofit" | "family_office" | "government-backed" | "unknown";
  companyCount?: number;
  website?: string;
  focus?: string;
  notable?: string;
  geo?: string;
  asOfYear?: number;
  sourceUrl?: string;
};

// Populated from agingbio.app /i/<slug> (used with permission from Karl Pfleger).
export const INVESTORS: Investor[] = [
${body}
];
`;
  await fs.writeFile(OUT, src);

  const w = investors.filter((i) => i.website).length;
  const f = investors.filter((i) => i.focus).length;
  console.log(`\nWrote ${investors.length} investors to ${path.relative(ROOT, OUT)}`);
  console.log(`  with website: ${w}, with focus: ${f}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
