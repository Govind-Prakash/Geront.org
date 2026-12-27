// Patch src/data/institutes.ts with openAlexIds for each curated institute
// where the OpenAlex API returned a validated match (see
// scripts/match-institutes-openalex.mjs). Institutes without an API match
// are left as-is (no openAlexIds field) and will render an empty state on
// their /institutes/[slug] page — the honest outcome for sub-centers that
// OpenAlex doesn't model as distinct entities.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const CANDIDATES = path.join(__dirname, "institute-openalex-candidates.json");
const INST_TS = path.join(ROOT, "src/data/institutes.ts");

async function main() {
  const cands = JSON.parse(await fs.readFile(CANDIDATES, "utf8"));
  const src = await fs.readFile(INST_TS, "utf8");

  // Build slug → top validated OpenAlex ID map. Top-1 only, already
  // isValidMatch-filtered upstream.
  const slugToIds = new Map();
  let withId = 0;
  for (const c of cands) {
    if (c.api.length > 0) {
      slugToIds.set(c.slug, [c.api[0].id]);
      withId++;
    }
  }
  console.log(`${withId} institutes have validated OpenAlex IDs`);

  // Patch each institute literal in-place. Each literal:
  //   { slug: "foo", name: "...", city: "...", country: "...", lat: ..., lng: ..., [type: "..."] },
  // Insert openAlexIds: ["I..."] before the closing brace, if not already present.
  const literalRe = /\{([^{}]*?)\}/g;
  let patched = 0;
  const next = src.replace(literalRe, (full, inner) => {
    const slugMatch = inner.match(/slug:\s*"([^"]+)"/);
    if (!slugMatch) return full;
    const slug = slugMatch[1];
    if (/openAlexIds\s*:/.test(inner)) return full; // already patched
    const ids = slugToIds.get(slug);
    if (!ids) return full;
    const idLiteral = `[${ids.map((id) => `"${id}"`).join(", ")}]`;
    // Insert after country field, maintaining reasonable ordering
    const withField = inner.replace(
      /(country:\s*"[^"]+",)/,
      `$1 openAlexIds: ${idLiteral},`
    );
    patched++;
    return `{${withField}}`;
  });

  if (patched === 0) {
    console.log("No institutes patched (all already had openAlexIds or no match found)");
    return;
  }

  await fs.writeFile(INST_TS, next);
  console.log(`Patched ${patched} institute literals in ${INST_TS}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
