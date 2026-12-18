// Geocode conferences that still have lat=0,lng=0 using OSM Nominatim.
//
// Nominatim is free, no key required, but rate-limited to 1 req/sec and
// requires a descriptive User-Agent with contact info.
//
// Handles the state-vs-city cases (e.g. "California, USA") by letting
// Nominatim return the state centroid — acceptable for a hero map dot.
//
// Usage: node scripts/geocode-conferences.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/conferences.ts");

const UA = "geront.org/1.0 (hello@geront.org)";
const DELAY_MS = 1100; // >1s between calls per Nominatim policy

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function geocode(city, country) {
  const q = `${city}, ${country}`;
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "1");
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "application/json" } });
  if (!res.ok) throw new Error(`Nominatim ${res.status}`);
  const arr = await res.json();
  if (!arr.length) return null;
  return { lat: +arr[0].lat, lng: +arr[0].lon };
}

async function main() {
  let src = await fs.readFile(FILE, "utf8");

  // Pull entries that have lat: 0, lng: 0
  const entryRe =
    /\{\s*slug:\s*"([^"]+)",\s*name:\s*"((?:[^"\\]|\\.)*)",\s*city:\s*"([^"]*)",\s*country:\s*"([^"]*)",\s*lat:\s*0\s*,\s*lng:\s*0\s*,\s*startDate:\s*"([^"]*)",\s*endDate:\s*"([^"]*)"\s*\},?/g;

  const targets = [];
  let m;
  while ((m = entryRe.exec(src)) !== null) {
    targets.push({ slug: m[1], city: m[3], country: m[4], raw: m[0] });
  }
  console.log(`${targets.length} conferences need geocoding`);

  let ok = 0,
    miss = 0;
  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    try {
      const coords = await geocode(t.city, t.country);
      if (!coords) {
        console.log(`[${i + 1}/${targets.length}] MISS ${t.city}, ${t.country}`);
        miss++;
      } else {
        console.log(
          `[${i + 1}/${targets.length}] ${t.city.padEnd(20)}, ${t.country.padEnd(16)} → ${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
        );
        const updated = t.raw.replace(
          /lat:\s*0\s*,\s*lng:\s*0/,
          `lat: ${coords.lat.toFixed(4)}, lng: ${coords.lng.toFixed(4)}`
        );
        src = src.replace(t.raw, updated);
        ok++;
      }
    } catch (e) {
      console.log(`[${i + 1}/${targets.length}] ERROR ${t.city}: ${e.message}`);
      miss++;
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(FILE, src);
  console.log(`\nDone. geocoded ${ok}, missed ${miss}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
