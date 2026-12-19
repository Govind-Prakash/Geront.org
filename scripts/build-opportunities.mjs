// Fetch opportunities array from agingbio.app's RSC payload and write
// src/data/opportunities.ts. Attribution: Karl Pfleger has given permission.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SEED = "https://agingbio.app/op/madura";

function bucketKind(kindText) {
  if (!kindText) return "Other";
  const k = kindText.toLowerCase();
  if (k.includes("fellowship")) return "Fellowship";
  if (k.includes("prize") || k.includes("challenge")) return "Prize";
  if (k.includes("accelerator") || k.includes("entrepreneurship")) return "Accelerator";
  if (k.includes("training") || k.includes("education")) return "Training";
  if (k.includes("award")) return "Award";
  if (k.includes("grant")) return "Grant";
  return "Other";
}

async function main() {
  const res = await fetch(SEED, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const re = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
  let raw = "";
  let m;
  while ((m = re.exec(html)) !== null) raw += m[1];
  const dec = JSON.parse(`"${raw}"`);
  const idx = dec.indexOf('"opportunities":[{');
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
  const arr = JSON.parse(dec.slice(bracket, end + 1));
  console.log(`fetched ${arr.length} opportunities`);

  const out = arr
    .filter((o) => o.name)
    .map((o) => {
      const rec = { slug: o.slug, name: o.name, category: bucketKind(o.kind) };
      if (o.kind) rec.kind = o.kind;
      if (o.organizer) rec.organizer = o.organizer;
      if (o.deadline) rec.deadline = o.deadline;
      if (o.url) rec.url = o.url;
      if (o.description) rec.description = o.description;
      if (o.notes) rec.notes = o.notes;
      rec.sourceUrl = `https://agingbio.app/op/${o.slug}`;
      return rec;
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const ts = `export type Opportunity = {
  slug: string;
  name: string;
  category: "Grant" | "Fellowship" | "Award" | "Prize" | "Accelerator" | "Training" | "Other";
  kind?: string;
  organizer?: string;
  deadline?: string;
  url?: string;
  description?: string;
  notes?: string;
  sourceUrl?: string;
};

// Populated from agingbio.app /op (used with permission from Karl Pfleger).
export const OPPORTUNITIES: Opportunity[] = [
${out.map((o) => `  ${JSON.stringify(o)},`).join("\n")}
];
`;
  await fs.writeFile(path.join(ROOT, "src/data/opportunities.ts"), ts);
  console.log(`wrote src/data/opportunities.ts (${out.length} entries)`);
}

main().catch((e) => { console.error(e); process.exit(1); });
