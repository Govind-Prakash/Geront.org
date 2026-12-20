// Normalise 2-letter ISO-3166 country codes stored in researchers-data.json
// to full country names. ~60 codes present: UK, IR, HR, AE, AM, etc.
//
// Idempotent: runs ISO-3166 map; leaves already-full names (USA, China, UK*)
// unchanged. Writes back in place.
//
// *note: some entries already use "UK" as a display name (856 rows). The map
// keeps "UK" → "UK" so these are untouched. Only true raw codes get expanded.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/researchers-data.json");

// ISO 3166-1 alpha-2 → display name. We intentionally keep "UK" and "USA"
// as the display forms since the dataset already uses those abbreviations
// for the top two country populations.
const CODE_TO_NAME = {
  AE: "UAE",
  AM: "Armenia",
  AT: "Austria",
  BA: "Bosnia and Herzegovina",
  BD: "Bangladesh",
  BG: "Bulgaria",
  BH: "Bahrain",
  BN: "Brunei",
  CO: "Colombia",
  CR: "Costa Rica",
  CU: "Cuba",
  CY: "Cyprus",
  EC: "Ecuador",
  EE: "Estonia",
  ET: "Ethiopia",
  FO: "Faroe Islands",
  GE: "Georgia",
  GH: "Ghana",
  HR: "Croatia",
  HU: "Hungary",
  IQ: "Iraq",
  IR: "Iran",
  IS: "Iceland",
  JM: "Jamaica",
  JO: "Jordan",
  KG: "Kyrgyzstan",
  KW: "Kuwait",
  KZ: "Kazakhstan",
  LB: "Lebanon",
  LK: "Sri Lanka",
  LT: "Lithuania",
  LU: "Luxembourg",
  LV: "Latvia",
  MC: "Monaco",
  MD: "Moldova",
  MN: "Mongolia",
  MO: "Macao",
  MQ: "Martinique",
  MS: "Montserrat",
  MT: "Malta",
  NP: "Nepal",
  OM: "Oman",
  PA: "Panama",
  PE: "Peru",
  PH: "Philippines",
  PK: "Pakistan",
  PR: "Puerto Rico",
  PS: "Palestine",
  QA: "Qatar",
  RO: "Romania",
  RS: "Serbia",
  SA: "Saudi Arabia",
  SI: "Slovenia",
  SK: "Slovakia",
  SN: "Senegal",
  TN: "Tunisia",
  UA: "Ukraine",
  UY: "Uruguay",
  VN: "Vietnam",
};

async function main() {
  const data = JSON.parse(await fs.readFile(FILE, "utf8"));
  const before = {};
  const after = {};
  let changed = 0;
  for (const r of data) {
    before[r.country] = (before[r.country] || 0) + 1;
    if (r.country && CODE_TO_NAME[r.country]) {
      r.country = CODE_TO_NAME[r.country];
      changed++;
    }
    after[r.country] = (after[r.country] || 0) + 1;
  }
  await fs.writeFile(FILE, JSON.stringify(data));

  const stillCodes = Object.keys(after)
    .filter((k) => /^[A-Z]{2}$/.test(k) && k !== "UK")
    .sort();
  console.log(`Changed ${changed} researchers.`);
  console.log(`\nRemaining 2-letter codes (NOT in our map — review):`);
  if (stillCodes.length === 0) console.log("  (none)");
  else for (const c of stillCodes) console.log(`  ${c}: ${after[c]}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
