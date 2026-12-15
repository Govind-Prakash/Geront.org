// Polish pass: re-attempt enrichment for researchers that didn't get a good
// match the first time. Uses OpenAlex's country-filter to narrow candidates
// before ranking — fixes "wrong Matt Piper" / "wrong Ana Maria Cuervo"
// style mismatches.
//
// Rules:
//   - Only operates on researchers NOT currently in researchers.ts with an
//     openAlexId (i.e., the 89 unmatched + any still in error state).
//   - Tries country-filtered search first, falls back to plain search.
//   - Writes to scripts/enrichment.json (same file, resumable), then
//     merge-enrichment.mjs picks it up as usual.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const IN_TS = path.join(ROOT, "src/data/researchers.ts");
const OUT_JSON = path.join(__dirname, "enrichment.json");

const MAILTO = "hello@geront.org";
const DELAY_MS = 450;
const MAX_RETRIES = 4;
const BACKOFF_MS = [2000, 5000, 15000, 30000];

const COUNTRY_TO_ISO = {
  USA: "US", Canada: "CA", UK: "GB", Germany: "DE", France: "FR",
  Netherlands: "NL", Belgium: "BE", Italy: "IT", Spain: "ES", Portugal: "PT",
  Switzerland: "CH", Austria: "AT", Denmark: "DK", Sweden: "SE", Norway: "NO",
  Finland: "FI", Greece: "GR", "Czech Republic": "CZ", Hungary: "HU",
  Romania: "RO", Russia: "RU", Argentina: "AR", Brazil: "BR", Chile: "CL",
  Mexico: "MX", Israel: "IL", India: "IN", Singapore: "SG", "South Korea": "KR",
  Japan: "JP", China: "CN", "Hong Kong": "HK", Taiwan: "TW", Australia: "AU",
};

function countryCodes(country) {
  return country
    .split("/")
    .map((c) => c.trim())
    .map((c) => COUNTRY_TO_ISO[c])
    .filter(Boolean);
}

async function loadResearchers() {
  const src = await fs.readFile(IN_TS, "utf8");
  const regex = /\{\s*slug:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*country:\s*"([^"]+)",\s*focus:\s*"([^"]+)",\s*model:\s*"([^"]+)"(?:\s*,[^}]*)?\s*\}/g;
  const out = [];
  for (const m of src.matchAll(regex)) {
    const hasOpenAlex = m[0].includes("openAlexId");
    out.push({ slug: m[1], name: m[2], country: m[3], focus: m[4], model: m[5], hasOpenAlex });
  }
  return out;
}

async function searchOpenAlex(name, countryCode) {
  const url = new URL("https://api.openalex.org/authors");
  url.searchParams.set("search", name);
  url.searchParams.set("per_page", "10");
  url.searchParams.set("mailto", MAILTO);
  if (countryCode) {
    url.searchParams.set("filter", `last_known_institution.country_code:${countryCode}`);
  }

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      headers: { "User-Agent": `geront-reenrich (mailto:${MAILTO})` },
    });
    if (res.ok) return (await res.json()).results || [];
    if (res.status === 429 && attempt < MAX_RETRIES) {
      await sleep(BACKOFF_MS[attempt]);
      continue;
    }
    throw new Error(`OpenAlex ${res.status}`);
  }
  throw new Error(`Retries exhausted`);
}

function nameScore(query, candidate) {
  const q = query.toLowerCase().replace(/[.\-']/g, "").split(/\s+/);
  const c = (candidate || "").toLowerCase().replace(/[.\-']/g, "").split(/\s+/);
  const hits = q.filter((t) => c.includes(t)).length;
  return hits / Math.max(q.length, 1);
}

function pickBest(results, researcher, requiredCountryCode) {
  let best = null;
  let bestScore = -Infinity;

  for (const r of results) {
    const inst = r.last_known_institution || r.last_known_institutions?.[0];
    const instCountry = inst?.country_code;
    const ns = nameScore(researcher.name, r.display_name);

    // Country-filtered mode → all results already match country → we only rank by name
    // Non-filtered mode → award country bonus if matches
    let countryBonus = 0;
    if (!requiredCountryCode && instCountry) {
      const codes = countryCodes(researcher.country);
      if (codes.includes(instCountry)) countryBonus = 0.3;
    }

    // Prefer candidates with actual publications
    const pubBonus = (r.works_count || 0) > 20 ? 0.1 : 0;

    const score = ns + countryBonus + pubBonus;
    if (score > bestScore) {
      bestScore = score;
      best = { result: r, score, nameScore: ns };
    }
  }
  return best;
}

async function enrich(researcher) {
  const codes = countryCodes(researcher.country);
  const primaryCode = codes[0];

  // Try country-filtered search first
  if (primaryCode) {
    try {
      const results = await searchOpenAlex(researcher.name, primaryCode);
      if (results.length) {
        const best = pickBest(results, researcher, primaryCode);
        if (best && best.nameScore >= 0.5) {
          return formatMatch(best, true);
        }
      }
    } catch (e) {
      console.log(`  country-filter failed for ${researcher.name}: ${e.message}`);
    }
    await sleep(DELAY_MS);
  }

  // Fallback: unfiltered search
  const results = await searchOpenAlex(researcher.name);
  if (!results.length) return { ok: false, reason: "no-results" };

  const best = pickBest(results, researcher, null);
  if (!best || best.nameScore < 0.5) return { ok: false, reason: "low-confidence" };
  return formatMatch(best, false);
}

function formatMatch(best, countryFiltered) {
  const { result, score, nameScore } = best;
  const inst = result.last_known_institution || result.last_known_institutions?.[0];
  return {
    ok: true,
    confidence: Math.min(score, 1),
    nameScore,
    countryFiltered,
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
  const needsEnrichment = researchers.filter((r) => !r.hasOpenAlex);
  console.log(`${researchers.length} total · ${needsEnrichment.length} need enrichment`);

  let enriched = {};
  try {
    enriched = JSON.parse(await fs.readFile(OUT_JSON, "utf8"));
  } catch {}

  let recovered = 0;
  let stillMissing = 0;
  const details = [];

  for (let i = 0; i < needsEnrichment.length; i++) {
    const r = needsEnrichment[i];
    try {
      const result = await enrich(r);
      if (result.ok) {
        enriched[r.slug] = result.matched;
        enriched[r.slug]._confidence = result.confidence;
        enriched[r.slug]._countryFiltered = result.countryFiltered;
        recovered++;
        details.push(`✓ ${r.name} → ${result.matched.displayName} (${result.matched.pubCount} pubs, ${result.matched.affiliation || "?"}) ${result.countryFiltered ? "[CF]" : ""}`);
      } else {
        stillMissing++;
        enriched[r.slug] = { error: result.reason };
      }
      process.stdout.write(
        `[${String(i + 1).padStart(3)}/${needsEnrichment.length}] ${r.name.padEnd(35).slice(0, 35)} ${result.ok ? "✓" : "✗"}\n`
      );
    } catch (e) {
      console.error(`  ${r.name}: ${e.message}`);
      enriched[r.slug] = { error: e.message };
      stillMissing++;
    }
    if ((i + 1) % 10 === 0) {
      await fs.writeFile(OUT_JSON, JSON.stringify(enriched, null, 2));
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(OUT_JSON, JSON.stringify(enriched, null, 2));
  console.log(`\nRecovered: ${recovered} · Still missing: ${stillMissing}`);
  console.log(`\nDetails:\n${details.join("\n")}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
