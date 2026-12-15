// Fetch NIA-funded aging research centers from NIH RePORTER.
// Covers:
//   - P30 Center Core Grants (Pepper Centers / Nathan Shock Centers)
//   - P01 Program Project Grants
//   - P50 Specialized Centers (includes Alzheimer's Disease Research Centers)
//
// Filters by `ic_codes: ["NIA"]` (National Institute on Aging).
// Deduplicates by org_name and skips entries already in institutes.ts.
//
// Output: scripts/candidate-institutes-nih.json — list for manual review
// before merging into src/data/institutes.ts.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const INSTITUTES_TS = path.join(ROOT, "src/data/institutes.ts");
const OUT_JSON = path.join(__dirname, "candidate-institutes-nih.json");

async function loadExistingInstitutes() {
  const src = await fs.readFile(INSTITUTES_TS, "utf8");
  const nameRe = /name:\s*"([^"]+)"/g;
  const names = new Set();
  for (const m of src.matchAll(nameRe)) {
    names.add(m[1].toLowerCase());
  }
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
    // Token overlap >= 60% both ways = treat as duplicate
    const ct = new Set(n.split(" "));
    const et = new Set(en.split(" "));
    let hits = 0;
    for (const t of ct) if (et.has(t)) hits++;
    if (hits / Math.min(ct.size, et.size) >= 0.6 && hits >= 2) return true;
  }
  return false;
}

async function queryRePORTER(activityCode) {
  const res = await fetch("https://api.reporter.nih.gov/v2/projects/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      criteria: {
        fiscal_years: [2024, 2025],
        activity_codes: [activityCode],
        agencies: ["NIH"],
        ic_codes: ["NIA"],
      },
      offset: 0,
      limit: 500,
      sort_field: "project_start_date",
      sort_order: "desc",
    }),
  });
  if (!res.ok) throw new Error(`RePORTER ${activityCode} ${res.status}`);
  const json = await res.json();
  return json.results || [];
}

async function main() {
  const existing = await loadExistingInstitutes();
  console.log(`Loaded ${existing.size} existing institute names`);

  const activityCodes = ["P30", "P01", "P50"];
  const candidates = new Map();

  for (const code of activityCodes) {
    const results = await queryRePORTER(code);
    console.log(`${code}: ${results.length} projects from NIA`);

    for (const r of results) {
      const org = r.organization || {};
      const name = org.org_name;
      if (!name) continue;

      // Normalise case: API returns uppercase names like "UNIVERSITY OF ILLINOIS AT CHICAGO"
      // Convert to Title Case
      const prettyName = name
        .toLowerCase()
        .replace(/\b([a-z])/g, (m) => m.toUpperCase())
        .replace(/\bOf\b/g, "of")
        .replace(/\bAnd\b/g, "and")
        .replace(/\bThe\b/g, "the")
        .replace(/\bAt\b/g, "at")
        .replace(/\bFor\b/g, "for");

      const key = normalize(name);
      if (candidates.has(key)) {
        candidates.get(key).projects.push({
          code: r.activity_code,
          title: r.project_title,
          num: r.core_project_num,
        });
        continue;
      }

      if (isDuplicate(name, existing)) continue;

      candidates.set(key, {
        name: prettyName,
        city: org.org_city || "",
        state: org.org_state || "",
        country: org.org_country === "UNITED STATES" ? "USA" : org.org_country || "USA",
        lat: r.geo_lat_lon?.lat ?? null,
        lng: r.geo_lat_lon?.lon ?? null,
        projects: [
          {
            code: r.activity_code,
            title: r.project_title,
            num: r.core_project_num,
          },
        ],
      });
    }

    await new Promise((r) => setTimeout(r, 500)); // polite between calls
  }

  // Keep only orgs with substantial aging research (10+ NIA projects).
  // Below that threshold we tend to pick up cancer / neuro centers
  // with a single NIA grant, which are not aging-focused institutes.
  const MIN_PROJECTS = 10;
  const list = Array.from(candidates.values())
    .filter((c) => c.projects.length >= MIN_PROJECTS)
    .sort((a, b) => b.projects.length - a.projects.length);

  await fs.writeFile(OUT_JSON, JSON.stringify(list, null, 2));
  console.log(`\n${list.length} new candidate institutes from NIA`);
  console.log(`Top 10 by project count:`);
  for (const c of list.slice(0, 10)) {
    console.log(
      `  ${c.name.padEnd(50).slice(0, 50)} ${c.city}, ${c.state} · ${c.projects.length} projects`
    );
  }
  console.log(`\nFull list: ${OUT_JSON}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
