// One-shot enrichment: for each researcher in src/data/researchers.ts,
// query OpenAlex, pick the best match (country as tiebreaker), and emit
// an enriched JSON file at scripts/enrichment.json for review before merge.
//
// Usage:
//   node scripts/enrich-researchers.mjs
//
// Produces:
//   scripts/enrichment.json         — { slug: { orcid, openAlexId, affiliation, affiliationCountry, pubCount, citedBy, confidence } }
//   scripts/enrichment-review.md    — human-readable list of low-confidence matches
//
// OpenAlex is free, no auth. Polite header `mailto` recommended.
// Rate limit: effectively 10 req/sec; we throttle to be safe.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS_TS = path.join(ROOT, "src/data/researchers.ts");
const OUT_JSON = path.join(__dirname, "enrichment.json");
const OUT_REVIEW = path.join(__dirname, "enrichment-review.md");

const MAILTO = "hello@geront.org"; // polite header for OpenAlex
const CONFIDENCE_THRESHOLD = 0.6; // below this → flagged for review
const DELAY_MS = 350; // ~3 req/sec, well under the limit
const MAX_RETRIES = 4;
const BACKOFF_MS = [2000, 5000, 15000, 30000];

// ---- Parse researchers.ts (naive but works for our structured file) ----
async function loadResearchers() {
  const src = await fs.readFile(RESEARCHERS_TS, "utf8");
  const objectRegex = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*country:\s*"([^"]+)",\s*focus:\s*"([^"]+)",\s*model:\s*"([^"]+)"\s*\}/g;
  const out = [];
  for (const m of src.matchAll(objectRegex)) {
    out.push({ slug: m[1], name: m[2], country: m[3], focus: m[4], model: m[5] });
  }
  return out;
}

// ---- Country name → ISO2 code for OpenAlex filtering ----
const COUNTRY_TO_ISO = {
  USA: "US", Canada: "CA", UK: "GB", Germany: "DE", France: "FR",
  Netherlands: "NL", Belgium: "BE", Italy: "IT", Spain: "ES", Portugal: "PT",
  Switzerland: "CH", Austria: "AT", Denmark: "DK", Sweden: "SE", Norway: "NO",
  Finland: "FI", Greece: "GR", Czech: "CZ", "Czech Republic": "CZ", Hungary: "HU",
  Romania: "RO", Russia: "RU", Argentina: "AR", Brazil: "BR", Chile: "CL",
  Mexico: "MX", Israel: "IL", India: "IN", Singapore: "SG", "South Korea": "KR",
  Japan: "JP", China: "CN", "Hong Kong": "HK", Taiwan: "TW",
  Australia: "AU", "Multiple (EU / India)": null,
};

function countryCodes(country) {
  // Handles "Germany/UK" etc.
  return country
    .split("/")
    .map((c) => c.trim())
    .map((c) => COUNTRY_TO_ISO[c])
    .filter(Boolean);
}

// ---- OpenAlex query with retry on 429 ----
async function searchOpenAlex(name) {
  const url = new URL("https://api.openalex.org/authors");
  url.searchParams.set("search", name);
  url.searchParams.set("per_page", "10");
  url.searchParams.set("mailto", MAILTO);

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      headers: { "User-Agent": `geront-enrichment (mailto:${MAILTO})` },
    });
    if (res.ok) return (await res.json()).results || [];
    if (res.status === 429 && attempt < MAX_RETRIES) {
      const wait = BACKOFF_MS[attempt];
      console.log(`  rate-limited, sleeping ${wait}ms before retry ${attempt + 1}...`);
      await sleep(wait);
      continue;
    }
    throw new Error(`OpenAlex ${res.status} for ${name}`);
  }
  throw new Error(`OpenAlex retries exhausted for ${name}`);
}

// ---- Scoring: name similarity + country bonus ----
function nameScore(query, candidate) {
  const q = query.toLowerCase().replace(/[.\-']/g, "").split(/\s+/);
  const c = (candidate || "").toLowerCase().replace(/[.\-']/g, "").split(/\s+/);
  const hits = q.filter((t) => c.includes(t)).length;
  return hits / Math.max(q.length, 1);
}

function pickBest(results, researcher) {
  const codes = countryCodes(researcher.country);
  let best = null;
  let bestScore = -Infinity;

  for (const r of results) {
    const inst = r.last_known_institution || r.last_known_institutions?.[0];
    const instCountry = inst?.country_code;
    const ns = nameScore(researcher.name, r.display_name);
    const countryBonus = codes.length && instCountry && codes.includes(instCountry) ? 0.3 : 0;
    const score = ns + countryBonus;
    if (score > bestScore) {
      bestScore = score;
      best = { result: r, score, nameScore: ns, countryMatched: countryBonus > 0 };
    }
  }

  return best;
}

async function enrich(researcher) {
  const results = await searchOpenAlex(researcher.name);
  if (!results.length) {
    return { slug: researcher.slug, ok: false, reason: "no-results" };
  }
  const best = pickBest(results, researcher);
  if (!best) return { slug: researcher.slug, ok: false, reason: "no-best" };

  const { result, score, nameScore, countryMatched } = best;
  const inst = result.last_known_institution || result.last_known_institutions?.[0];
  return {
    slug: researcher.slug,
    ok: true,
    confidence: Math.min(score, 1),
    nameScore,
    countryMatched,
    matched: {
      displayName: result.display_name,
      openAlexId: result.id?.replace("https://openalex.org/", "") || null,
      orcid: result.orcid?.replace("https://orcid.org/", "") || null,
      affiliation: inst?.display_name || null,
      affiliationCountry: inst?.country_code || null,
      pubCount: result.works_count || 0,
      citedBy: result.cited_by_count || 0,
    },
  };
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const researchers = await loadResearchers();
  console.log(`Loaded ${researchers.length} researchers`);

  // Resume: load existing enrichment.json if present
  let enriched = {};
  try {
    enriched = JSON.parse(await fs.readFile(OUT_JSON, "utf8"));
    const alreadyDone = Object.values(enriched).filter((v) => v && !v.error && v.openAlexId).length;
    console.log(`Resuming: ${alreadyDone} already enriched, ${Object.keys(enriched).length} total tracked`);
  } catch {
    // No existing file — fresh start
  }

  const review = [];
  let ok = 0;
  let notFound = 0;
  let lowConf = 0;
  let skipped = 0;

  for (let i = 0; i < researchers.length; i++) {
    const r = researchers[i];

    // Skip if we already have a successful enrichment for this slug
    const existing = enriched[r.slug];
    if (existing && !existing.error && existing.openAlexId) {
      skipped++;
      continue;
    }

    try {
      const result = await enrich(r);
      if (!result.ok) {
        notFound++;
        review.push(`- ❌ **${r.name}** (${r.country}) — ${result.reason}`);
        enriched[r.slug] = { error: result.reason };
      } else {
        const low = result.confidence < CONFIDENCE_THRESHOLD;
        if (low) lowConf++;
        else ok++;
        if (low) {
          review.push(
            `- ⚠️ **${r.name}** (${r.country}) → matched \`${result.matched.displayName}\` @ ${result.matched.affiliation || "?"} (${result.matched.affiliationCountry || "?"}) — conf=${result.confidence.toFixed(2)}, ORCID=${result.matched.orcid || "—"}`
          );
        }
        enriched[r.slug] = result.matched;
        enriched[r.slug]._confidence = result.confidence;
        enriched[r.slug]._countryMatched = result.countryMatched;
      }
      process.stdout.write(
        `[${String(i + 1).padStart(3, " ")}/${researchers.length}] ${r.name.padEnd(35).slice(0, 35)} ${
          result.ok ? (result.confidence >= CONFIDENCE_THRESHOLD ? "✓" : "⚠") : "✗"
        }\n`
      );
    } catch (e) {
      console.error(`Error on ${r.name}:`, e.message);
      enriched[r.slug] = { error: e.message };
    }
    // Checkpoint every 20 researchers
    if ((i + 1) % 20 === 0) {
      await fs.writeFile(OUT_JSON, JSON.stringify(enriched, null, 2));
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(OUT_JSON, JSON.stringify(enriched, null, 2));
  await fs.writeFile(
    OUT_REVIEW,
    [
      `# Enrichment review — ${new Date().toISOString().slice(0, 10)}\n`,
      `Of ${researchers.length} researchers:`,
      `- ✅ **${ok}** high-confidence matches`,
      `- ⚠️ **${lowConf}** low-confidence matches (review below)`,
      `- ❌ **${notFound}** not found on OpenAlex\n`,
      `## Flagged for review (confidence < ${CONFIDENCE_THRESHOLD})\n`,
      ...review,
    ].join("\n")
  );

  console.log(`\nWrote ${OUT_JSON}`);
  console.log(`Wrote ${OUT_REVIEW}`);
  console.log(
    `\nSummary this run: ${ok} high-conf · ${lowConf} low-conf · ${notFound} not-found · ${skipped} skipped (already enriched)`
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
