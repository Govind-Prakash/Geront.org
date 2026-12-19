// Fetch therapeutics, diagnostics, journals arrays from agingbio.app's RSC
// payload and write src/data/{therapeutics,diagnostics,journals}.ts.
//
// Attribution: Karl Pfleger has given permission for agingbio data use.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const SOURCES = [
  { seed: "https://agingbio.app/tx/rapamycin-acarbose-raac-stage-ii", key: '"therapeutics":[{', type: "Therapeutic", out: "therapeutics.ts" },
  { seed: "https://agingbio.app/dx/standard-eye-exam", key: '"diagnostics":[{', type: "Diagnostic", out: "diagnostics.ts" },
  { seed: "https://agingbio.app/j/immunity-and-aging", key: '"journals":[{', type: "Journal", out: "journals.ts" },
];

async function fetchArray(seed, key) {
  const res = await fetch(seed, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`${seed} HTTP ${res.status}`);
  const html = await res.text();
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let raw = "";
  let m;
  while ((m = re.exec(html)) !== null) raw += m[1];
  const dec = JSON.parse(`"${raw}"`);
  const idx = dec.indexOf(key);
  if (idx < 0) throw new Error(`${key} not found at ${seed}`);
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

function compactTherapeutic(t) {
  const out = { slug: t.slug, name: t.name };
  if (t.modality) out.modality = t.modality;
  if (t.kind) out.kind = t.kind;
  if (t.hallmark) out.hallmark = t.hallmark;
  if (t.availability) out.availability = t.availability;
  if (t.summary) out.summary = t.summary;
  if (t.notes) out.notes = t.notes;
  if (t.itpTested) {
    out.itpTested = true;
    if (t.itpYearFirstTested) out.itpYearFirstTested = t.itpYearFirstTested;
    if (t.itpMedianPctMaleMax) out.itpMedianPctMaleMax = Number(t.itpMedianPctMaleMax);
    if (t.itpMedianPctFemaleMax) out.itpMedianPctFemaleMax = Number(t.itpMedianPctFemaleMax);
    if (t.itpSexEffect) out.itpSexEffect = t.itpSexEffect;
    if (t.itpReplicated !== undefined) out.itpReplicated = Boolean(t.itpReplicated);
    if (t.itpPrimaryDoi) out.itpPrimaryDoi = t.itpPrimaryDoi;
  }
  if (t.rodentLifespan) out.rodentLifespan = t.rodentLifespan;
  if (t.lifespanIoUrl) out.lifespanIoUrl = t.lifespanIoUrl;
  if (t.consumerLabUrl) out.consumerLabUrl = t.consumerLabUrl;
  out.sourceUrl = `https://agingbio.app/tx/${t.slug}`;
  return out;
}

function compactDiagnostic(d) {
  const out = { slug: d.slug, name: d.name };
  if (d.kind) out.kind = d.kind;
  if (d.testType) out.testType = d.testType;
  if (d.sample) out.sample = d.sample;
  if (d.provider) out.provider = d.provider;
  if (d.price) out.price = d.price;
  if (d.howToGet) out.howToGet = d.howToGet;
  if (d.details) out.details = d.details;
  if (d.locations) out.locations = d.locations;
  if (d.notes) out.notes = d.notes;
  if (d.url) out.url = d.url;
  out.sourceUrl = `https://agingbio.app/dx/${d.slug}`;
  return out;
}

function compactJournal(j) {
  const out = { slug: j.slug, name: j.name };
  if (j.publisher) out.publisher = j.publisher;
  if (j.impactFactor) out.impactFactor = Number(j.impactFactor);
  if (j.scimagoRank) out.scimagoRank = Number(j.scimagoRank);
  if (j.focus) out.focus = j.focus;
  if (j.openAccess) out.openAccess = j.openAccess;
  if (j.url) out.url = j.url;
  if (j.notes) out.notes = j.notes;
  out.sourceUrl = `https://agingbio.app/j/${j.slug}`;
  return out;
}

const TS_TYPES = {
  Therapeutic: `export type Therapeutic = {
  slug: string;
  name: string;
  modality?: string;
  kind?: string;
  hallmark?: string;
  availability?: string;
  summary?: string;
  notes?: string;
  itpTested?: boolean;
  itpYearFirstTested?: number;
  itpMedianPctMaleMax?: number;
  itpMedianPctFemaleMax?: number;
  itpSexEffect?: string;
  itpReplicated?: boolean;
  itpPrimaryDoi?: string;
  rodentLifespan?: string;
  lifespanIoUrl?: string;
  consumerLabUrl?: string;
  sourceUrl?: string;
};`,
  Diagnostic: `export type Diagnostic = {
  slug: string;
  name: string;
  kind?: string;
  testType?: string;
  sample?: string;
  provider?: string;
  price?: string;
  howToGet?: string;
  details?: string;
  locations?: string;
  notes?: string;
  url?: string;
  sourceUrl?: string;
};`,
  Journal: `export type Journal = {
  slug: string;
  name: string;
  publisher?: string;
  impactFactor?: number;
  scimagoRank?: number;
  focus?: string;
  openAccess?: string;
  url?: string;
  notes?: string;
  sourceUrl?: string;
};`,
};

const CONST_NAMES = {
  Therapeutic: "THERAPEUTICS",
  Diagnostic: "DIAGNOSTICS",
  Journal: "JOURNALS",
};

async function main() {
  for (const src of SOURCES) {
    console.log(`\n=== ${src.out} ===`);
    const arr = await fetchArray(src.seed, src.key);
    console.log(`  ${arr.length} entries from agingbio`);
    const compact = src.type === "Therapeutic"
      ? arr.map(compactTherapeutic)
      : src.type === "Diagnostic"
      ? arr.map(compactDiagnostic)
      : arr.map(compactJournal);
    // Sort: therapeutics by itpTested+lifespan desc; diagnostics by name; journals by IF desc
    if (src.type === "Therapeutic") {
      compact.sort((a, b) => {
        const am = (a.itpMedianPctMaleMax || 0) + (a.itpMedianPctFemaleMax || 0);
        const bm = (b.itpMedianPctMaleMax || 0) + (b.itpMedianPctFemaleMax || 0);
        return bm - am;
      });
    } else if (src.type === "Journal") {
      compact.sort((a, b) => (b.impactFactor || 0) - (a.impactFactor || 0));
    } else {
      compact.sort((a, b) => a.name.localeCompare(b.name));
    }
    const body = compact
      .map((e) => `  ${JSON.stringify(e)},`)
      .join("\n");
    const constName = CONST_NAMES[src.type];
    const ts = `${TS_TYPES[src.type]}

// Populated from agingbio.app (used with permission from Karl Pfleger).
export const ${constName}: ${src.type}[] = [
${body}
];
`;
    await fs.writeFile(path.join(ROOT, "src/data", src.out), ts);
    console.log(`  wrote src/data/${src.out}`);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
