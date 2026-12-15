// Fetch CC-licensed profile photos from Wikimedia Commons for researchers
// that have Wikidata entries. ORCID-ONLY matching — refuses name-fallback
// to avoid wrong-person photos (e.g. the famous name-collision case of
// "Matt Piper" where the top Wikidata hit is a professional footballer,
// not the aging researcher at Monash).
//
// Trade-off: lower coverage (only researchers with an ORCID that's also
// been added to their Wikidata entry — probably ~30-60 out of 297), but
// 100% correct matches. Preferable to a mix of real and wrong.
//
// Pipeline:
//   1. For each researcher with orcid: query Wikidata by ORCID → entity Q-ID
//   2. Get the entity's P18 (image) claim
//   3. Resolve image to a Commons thumbnail (max 512px)
//   4. Save to public/avatars/<slug>.jpg
//   5. Record license + attribution in src/data/photo-attribution.json

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TS = path.join(ROOT, "src/data/researchers.ts");
const OUT_DIR = path.join(ROOT, "public/avatars");
const ATTRIB_JSON = path.join(ROOT, "src/data/photo-attribution.json");

const USER_AGENT = "GerontPhotoFetcher/1.0 (https://geront.org; hello@geront.org)";
const DELAY_MS = 500; // polite to Wikimedia

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function loadResearchers() {
  const src = await fs.readFile(TS, "utf8");
  // Two-step: first match each researcher object literal, then search
  // within each one for name + orcid. Avoids greedy/non-greedy pitfalls.
  const objectRe = /\{\s*slug:\s*"[^"]+"[^}]*\}/g;
  const out = [];
  for (const [literal] of [...src.matchAll(objectRe)].map((m) => [m[0]])) {
    const slug = literal.match(/slug:\s*"([^"]+)"/)?.[1];
    const name = literal.match(/name:\s*"([^"]+)"/)?.[1];
    const orcid = literal.match(/orcid:\s*"([^"]+)"/)?.[1] || null;
    if (slug && name) out.push({ slug, name, orcid });
  }
  return out;
}

async function findQidByOrcid(orcid) {
  const url = `https://www.wikidata.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent("haswbstatement:P496=" + orcid)}&srnamespace=0&format=json&origin=*`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  const json = await res.json();
  return json.query?.search?.[0]?.title || null;
}

async function findQidByName(name) {
  // Fallback: search for the name and find a result that's a human (Q5)
  const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(name)}&language=en&type=item&format=json&limit=3&origin=*`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  const json = await res.json();
  for (const hit of json.search || []) {
    // Verify it's a person
    const isHuman = await checkIsHuman(hit.id);
    if (isHuman) return hit.id;
    await sleep(DELAY_MS);
  }
  return null;
}

async function checkIsHuman(qid) {
  const url = `https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${qid}&property=P31&format=json&origin=*`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return false;
  const json = await res.json();
  const claims = json.claims?.P31 || [];
  return claims.some((c) => c.mainsnak?.datavalue?.value?.id === "Q5");
}

async function getImageAndLicence(qid) {
  // Get P18 (image filename) + we'll pull license later from image metadata
  const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&props=claims&format=json&origin=*`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  const json = await res.json();
  const img = json.entities?.[qid]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  if (!img) return null;
  return { filename: img };
}

async function getImageMetadata(filename) {
  // Query Commons API for license + author
  const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent("File:" + filename)}&prop=imageinfo&iiprop=extmetadata|url&iiurlwidth=512&format=json&origin=*`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  const json = await res.json();
  const pages = json.query?.pages;
  if (!pages) return null;
  const page = pages[Object.keys(pages)[0]];
  const info = page?.imageinfo?.[0];
  if (!info) return null;
  return {
    thumbUrl: info.thumburl,
    licence: info.extmetadata?.LicenseShortName?.value || null,
    author: stripHtml(info.extmetadata?.Artist?.value || "") || null,
    licenceUrl: info.extmetadata?.LicenseUrl?.value || null,
  };
}

function stripHtml(s) {
  return s
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function downloadImage(url, destPath) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`Download ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.writeFile(destPath, buf);
  return buf.length;
}

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });

  const researchers = await loadResearchers();
  console.log(`${researchers.length} researchers · ${researchers.filter((r) => r.orcid).length} with ORCID`);

  let existing = {};
  try {
    existing = JSON.parse(await fs.readFile(ATTRIB_JSON, "utf8"));
  } catch {}

  let found = 0;
  let skipped = 0;
  let noPhoto = 0;

  for (let i = 0; i < researchers.length; i++) {
    const r = researchers[i];
    const label = `[${String(i + 1).padStart(3)}/${researchers.length}] ${r.slug.padEnd(35).slice(0, 35)}`;

    if (existing[r.slug]) {
      skipped++;
      continue;
    }

    try {
      if (!r.orcid) {
        // Deliberate: no ORCID means no safe way to disambiguate.
        // Skip rather than risk fetching a wrong-person photo.
        existing[r.slug] = { status: "skipped-no-orcid" };
        skipped++;
        continue;
      }
      const qid = await findQidByOrcid(r.orcid);
      await sleep(DELAY_MS);
      if (!qid) {
        process.stdout.write(`${label} no Wikidata entry for ORCID ${r.orcid}\n`);
        existing[r.slug] = { status: "no-entry", orcid: r.orcid };
        noPhoto++;
        continue;
      }

      const imgInfo = await getImageAndLicence(qid);
      await sleep(DELAY_MS);
      if (!imgInfo) {
        process.stdout.write(`${label} ${qid} no photo\n`);
        existing[r.slug] = { status: "no-photo", qid };
        noPhoto++;
        continue;
      }

      const meta = await getImageMetadata(imgInfo.filename);
      await sleep(DELAY_MS);
      if (!meta?.thumbUrl) {
        process.stdout.write(`${label} ${qid} no thumb\n`);
        existing[r.slug] = { status: "no-thumb", qid };
        noPhoto++;
        continue;
      }

      const dest = path.join(OUT_DIR, `${r.slug}.jpg`);
      await downloadImage(meta.thumbUrl, dest);

      existing[r.slug] = {
        status: "ok",
        qid,
        filename: imgInfo.filename,
        licence: meta.licence,
        author: meta.author,
        licenceUrl: meta.licenceUrl,
      };
      found++;
      process.stdout.write(`${label} ✓ ${meta.licence || "?"} · ${imgInfo.filename}\n`);
    } catch (e) {
      console.error(`${label} ERROR: ${e.message}`);
      existing[r.slug] = { status: "error", error: e.message };
    }

    if ((i + 1) % 10 === 0) {
      await fs.writeFile(ATTRIB_JSON, JSON.stringify(existing, null, 2));
    }
  }

  await fs.writeFile(ATTRIB_JSON, JSON.stringify(existing, null, 2));
  console.log(`\nFound: ${found} · No photo: ${noPhoto} · Skipped: ${skipped}`);
  console.log(`Photos in: ${OUT_DIR}`);
  console.log(`Attribution: ${ATTRIB_JSON}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
