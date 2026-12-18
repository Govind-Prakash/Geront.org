// Merge geroind.com/public/data/people.json (CC BY 4.0) into our researcher
// dataset. Adds photo + bio fields, with attribution tracked in
// src/data/photo-attribution.json.
//
// Match strategy (strictest to loosest):
//   1. exact slug match
//   2. ORCID match (when geroind supplies one)
//   3. first + last normalized name match (ignoring middle initials) — only
//      accept if exactly one of ours matches to avoid namesakes
//
// Photos are downloaded from geroind's CDN at per_NNNN-512.webp and stored
// at public/avatars/geroind/<slug>.webp. Existing photo fields (Wikimedia)
// are NOT overwritten.
//
// Usage: node scripts/merge-geroind.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SOURCE_URL = "https://geroind.com/public/data/people.json";
const PHOTO_URL_BASE = "https://geroind.com/public/img/people";
const PHOTO_DIR = path.join(ROOT, "public/avatars/geroind");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const ATTRIB = path.join(ROOT, "src/data/photo-attribution.json");

const UA = "geront.org/1.0 (hello@geront.org)";

function norm(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z ]+/g, "")
    .trim()
    .replace(/\s+/g, " ");
}

function firstLast(name) {
  const p = norm(name).split(" ");
  return `${p[0]}|${p[p.length - 1]}`;
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}

async function downloadPhoto(id, dest) {
  // Prefer the 512 variant; fall back to 256
  for (const size of [512, 256]) {
    const url = `${PHOTO_URL_BASE}/${id}-${size}.webp`;
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      await fs.writeFile(dest, buf);
      return size;
    }
  }
  throw new Error(`no photo found for ${id}`);
}

async function main() {
  console.log("Fetching geroind people.json…");
  const people = await fetchJson(SOURCE_URL);
  console.log(`  ${people.length} geroind researchers`);

  await fs.mkdir(PHOTO_DIR, { recursive: true });

  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const bySlug = new Map(researchers.map((r) => [r.slug, r]));
  const byOrcid = new Map();
  const byFirstLast = new Map();
  for (const r of researchers) {
    if (r.orcid) byOrcid.set(r.orcid, r);
    const key = firstLast(r.name);
    if (!byFirstLast.has(key)) byFirstLast.set(key, []);
    byFirstLast.get(key).push(r);
  }

  let attrib = {};
  try {
    attrib = JSON.parse(await fs.readFile(ATTRIB, "utf8"));
  } catch {}

  const matches = [];
  const misses = [];
  for (const g of people) {
    let r = bySlug.get(g.slug);
    let via = r ? "slug" : null;
    if (!r) {
      const orcidUrl = g.links?.orcid?.url;
      const m = orcidUrl?.match(/(\d{4}-\d{4}-\d{4}-\d{3}[0-9X])/);
      if (m && byOrcid.has(m[1])) {
        r = byOrcid.get(m[1]);
        via = "orcid";
      }
    }
    if (!r) {
      const cand = byFirstLast.get(firstLast(g.name.display)) || [];
      if (cand.length === 1) {
        r = cand[0];
        via = "name";
      }
    }
    if (r) matches.push({ g, r, via });
    else misses.push(g.name.display);
  }
  console.log(
    `  matched ${matches.length} (slug:${matches.filter((m) => m.via === "slug").length} orcid:${matches.filter((m) => m.via === "orcid").length} name:${matches.filter((m) => m.via === "name").length})`
  );
  console.log(`  unmatched: ${misses.length}`);

  console.log("\nDownloading photos + merging…");
  let photoNew = 0;
  let photoKept = 0;
  let bioNew = 0;
  for (const { g, r } of matches) {
    const photoPath = `/avatars/geroind/${r.slug}.webp`;
    const dest = path.join(PHOTO_DIR, `${r.slug}.webp`);

    try {
      await fs.access(dest);
      // already downloaded
    } catch {
      try {
        await downloadPhoto(g.id, dest);
      } catch (e) {
        console.log(`  no photo for ${r.slug}: ${e.message}`);
      }
    }

    // Only set photo if we don't already have one
    if (!r.photo) {
      try {
        await fs.access(dest);
        r.photo = photoPath;
        photoNew++;
      } catch {}
    } else {
      photoKept++;
    }

    // Always add bio (from geroind) if one is available
    if (g.impact?.text && !r.bio) {
      r.bio = g.impact.text;
      r.bioSource = "geroind.com";
      bioNew++;
    }

    // Attribution entry
    attrib[r.slug] = {
      ...(attrib[r.slug] || {}),
      status: "ok",
      source: "geroind.com",
      sourceUrl: `https://geroind.com/people/${g.slug}/`,
      licence: "CC BY 4.0",
      licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
      imageOriginal: g.photo?.image_url || null,
      imagePage: g.photo?.page_url || null,
    };
  }

  await fs.writeFile(RESEARCHERS, JSON.stringify(researchers));
  await fs.writeFile(ATTRIB, JSON.stringify(attrib, null, 2));

  console.log(`\nDone.`);
  console.log(`  photos added: ${photoNew}`);
  console.log(`  photos preserved (existing): ${photoKept}`);
  console.log(`  bios added: ${bioNew}`);
  console.log(`  unmatched geroind entries: ${misses.length}`);
  console.log(`\nunmatched (likely non-researchers or not in corpus):`);
  misses.forEach((n) => console.log(`  ${n}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
