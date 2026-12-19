// Backfill publisher / impactFactor / focus for journals missing data,
// using OpenAlex /sources endpoint.
//
// Matches by name (case-insensitive). If no strong match, leaves fields
// as-is. Only fills missing fields; never overwrites existing data.
//
// Env: OPENALEX_API_KEY (optional)
// Usage: OPENALEX_API_KEY=... node scripts/enrich-journals-from-openalex.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/journals.ts");

const API_KEY = process.env.OPENALEX_API_KEY || "";
const MAILTO = "hello@geront.org";
const DELAY_MS = API_KEY ? 100 : 300;

function normalize(s) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}

async function fetchSource(name) {
  const url = new URL("https://api.openalex.org/sources");
  url.searchParams.set("search", name);
  url.searchParams.set("per_page", "5");
  url.searchParams.set("select", "id,display_name,alternate_titles,abbreviated_title,host_organization_name,summary_stats,topics,type,homepage_url");
  url.searchParams.set("mailto", MAILTO);
  const headers = { "User-Agent": `geront-journals (mailto:${MAILTO})` };
  if (API_KEY) headers.Authorization = `Bearer ${API_KEY}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`OpenAlex ${res.status}`);
  const j = await res.json();
  if (!j.results?.length) return null;

  // Prefer exact name match; else name-containment; else first result (which
  // OpenAlex already relevance-ranks).
  const needle = normalize(name);
  const exact = j.results.find((r) => normalize(r.display_name) === needle);
  if (exact) return exact;
  const alt = j.results.find((r) =>
    (r.alternate_titles || []).some((t) => normalize(t) === needle)
  );
  if (alt) return alt;
  const contain = j.results.find((r) => normalize(r.display_name).includes(needle));
  if (contain) return contain;
  // Only accept first result if names are reasonably similar
  const first = j.results[0];
  const firstName = normalize(first.display_name);
  if (firstName.includes(needle) || needle.includes(firstName)) return first;
  return null;
}

async function main() {
  const src = await fs.readFile(FILE, "utf8");

  // Parse each journal line into an object + its line range
  const lineRegex = /^(  )(\{[^\n]+\}),?\s*$/gm;
  const journals = [];
  let m;
  while ((m = lineRegex.exec(src)) !== null) {
    const raw = m[0];
    try {
      const obj = JSON.parse(raw.trim().replace(/,$/, ""));
      journals.push({ raw, start: m.index, end: m.index + m[0].length, obj });
    } catch {}
  }
  console.log(`Loaded ${journals.length} journal entries`);

  let fetched = 0, matched = 0, skipped = 0;
  for (const j of journals) {
    const needs = !j.obj.publisher || !j.obj.focus || !j.obj.impactFactor;
    if (!needs) { skipped++; continue; }
    try {
      const s = await fetchSource(j.obj.name);
      fetched++;
      if (!s) {
        process.stdout.write(`  miss  ${j.obj.name}\n`);
        continue;
      }
      matched++;
      // Publisher
      if (!j.obj.publisher && s.host_organization_name) {
        j.obj.publisher = s.host_organization_name;
      }
      // Impact factor (use OpenAlex 2yr_mean_citedness as proxy)
      if (!j.obj.impactFactor && typeof s.summary_stats?.["2yr_mean_citedness"] === "number") {
        j.obj.impactFactor = Math.round(s.summary_stats["2yr_mean_citedness"] * 100) / 100;
      }
      // Focus from top 2 OpenAlex topics
      if (!j.obj.focus && s.topics?.length) {
        const topTopics = s.topics
          .slice()
          .sort((a, b) => (b.count || 0) - (a.count || 0))
          .slice(0, 2)
          .map((t) => t.display_name);
        if (topTopics.length) j.obj.focus = topTopics.join(" · ");
      }
      // URL fallback
      if (!j.obj.url && s.homepage_url) {
        j.obj.url = s.homepage_url;
      }
      process.stdout.write(
        `  ok    ${j.obj.name.padEnd(45).slice(0, 45)} → ${s.display_name.padEnd(45).slice(0, 45)} pub=${s.host_organization_name || "-"} IF=${s.summary_stats?.["2yr_mean_citedness"] ?? "-"}\n`
      );
    } catch (e) {
      console.error(`  err   ${j.obj.name}: ${e.message}`);
    }
    await new Promise((r) => setTimeout(r, DELAY_MS));
  }

  // Rebuild file. Journals are sorted by impact factor desc in the source
  // file; preserve by reconstructing after sort.
  const header = src.slice(0, journals[0].start);
  const footer = src.slice(journals[journals.length - 1].end);
  journals.sort((a, b) => (b.obj.impactFactor || 0) - (a.obj.impactFactor || 0));
  const body = journals.map((j) => `  ${JSON.stringify(j.obj)},`).join("\n");
  await fs.writeFile(FILE, `${header}${body}${footer}`);

  console.log(`\nDone. fetched ${fetched}, matched ${matched}, skipped ${skipped}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
