// Merge curated NIH RePORTER candidates into src/data/institutes.ts.
// Cleans names, generates slugs, uses the real geo_lat_lon from RePORTER.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TS = path.join(ROOT, "src/data/institutes.ts");
const CAND = path.join(__dirname, "candidate-institutes-nih.json");

// Manual curation: cleaned display name per raw RePORTER org_name.
// Keys are the raw name (as RePORTER returns it after our Title Case).
// If value is null → skip (duplicate of something we already have, or not
// aging-focused enough).
const RENAME = {
  "University of Tx Md Anderson Can Ctr": null, // cancer center
  "Johns Hopkins University": "Johns Hopkins University (OAIC Pepper Center)",
  "Northwestern University": "Northwestern University (Buehler Center on Aging)",
  "Yale University": "Yale University (Program on Aging)",
  "Columbia University Health Sciences": "Columbia University Aging Center",
  "University of New Mexico Health Scis Ctr": "University of New Mexico Health Sciences Center",
  "Vanderbilt University Medical Center": "Vanderbilt University Medical Center (Aging)",
  "New York University School of Medicine": "NYU Grossman School of Medicine (Aging)",
  "Dana-Farber Cancer Inst": null, // cancer
  "University of South Carolina at Columbia": "University of South Carolina SmartState Center on Healthy Aging",
  "University of Illinois at Chicago": "University of Illinois Chicago (Aging programs)",
  "Fred Hutchinson Cancer Center": "Fred Hutchinson Cancer Center (Aging & Cancer)",
  "Stanford University": "Stanford University (Aging & Longevity programs)",
  "Icahn School of Medicine at Mount Sinai": "Icahn School of Medicine at Mount Sinai (Molecular Aging)",
  "University of Texas Hlth Science Center": null, // overlap with Barshop + Nathan Shock
  "University of Colorado Denver": "University of Colorado (Rocky Mountain OAIC)",
  "Dartmouth College": "Dartmouth College (Center for Biomedical Imaging + OAIC)",
  "Sloan-Kettering Inst Can Research": null, // cancer
  "Boston University Medical Campus": "Boston University (Framingham + OAIC)",
  "Sanford Burnham Prebys Medical Discovery Institute": "Sanford Burnham Prebys (Aging & Metabolism Program)",
  "Princeton University": "Princeton University (Lewis-Sigler Institute)",
  "Ut Southwestern Medical Center": "UT Southwestern Medical Center",
  "Massachusetts General Hospital": "Massachusetts General Hospital (Aging & Alzheimer research)",
  "Georgetown University": null, // thin
  "Harvard Medical School": null, // overlap with Harvard Glenn Center already present
  "Univ of Massachusetts Med Sch Worcester": null, // thin
  "Research Inst Nationwide Children'S Hosp": null, // pediatric
  "University of Wisconsin-Madison": "University of Wisconsin-Madison (Institute on Aging)",
  "Medical University of South Carolina": null, // thin
  "Weill Medical Coll of Cornell Univ": null, // thin, use Rockefeller already
};

function slugify(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function titleCity(city) {
  return city
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase() + w.slice(1))
    .join(" ");
}

async function main() {
  const [tsSrc, candSrc] = await Promise.all([
    fs.readFile(TS, "utf8"),
    fs.readFile(CAND, "utf8"),
  ]);
  const candidates = JSON.parse(candSrc);

  const additions = [];
  for (const c of candidates) {
    if (c.projects.length < 14) continue; // match our RENAME keys
    const cleaned = RENAME[c.name];
    if (cleaned === null) continue; // deliberate skip
    if (cleaned === undefined) continue; // not in whitelist
    if (!c.lat || !c.lng) continue;

    const slug = slugify(cleaned);
    additions.push({
      slug,
      name: cleaned,
      city: titleCity(c.city),
      country: "USA",
      lat: c.lat,
      lng: c.lng,
    });
  }

  // Insert BEFORE the closing ]; of RESEARCHERS/INSTITUTES list
  const insertBefore = /^];\s*$/m;
  const block = [
    "",
    "  // Added from NIH RePORTER NIA-funded P30/P01/P50 centers (2024-2025)",
    ...additions.map(
      (i) =>
        `  { slug: "${i.slug}", name: ${JSON.stringify(i.name)}, city: ${JSON.stringify(i.city)}, country: "${i.country}", lat: ${i.lat}, lng: ${i.lng} },`
    ),
  ].join("\n");

  const updated = tsSrc.replace(insertBefore, `${block}\n];`);
  await fs.writeFile(TS, updated);

  console.log(`Added ${additions.length} new institutes from NIH RePORTER:`);
  for (const a of additions) {
    console.log(`  ${a.slug.padEnd(50).slice(0, 50)} ${a.name.slice(0, 55)}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
