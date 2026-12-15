// Merge successfully-fetched Wikidata photos into src/data/researchers.ts
// by adding `photo: "/avatars/<slug>.jpg"` to each researcher whose
// attribution record shows status === "ok".

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TS = path.join(ROOT, "src/data/researchers.ts");
const ATTRIB = path.join(ROOT, "src/data/photo-attribution.json");

async function main() {
  const [tsSrc, attribSrc] = await Promise.all([
    fs.readFile(TS, "utf8"),
    fs.readFile(ATTRIB, "utf8"),
  ]);
  const attrib = JSON.parse(attribSrc);
  const okSlugs = new Set(
    Object.entries(attrib)
      .filter(([, v]) => v?.status === "ok")
      .map(([slug]) => slug)
  );

  // For each researcher object literal, inject `photo: "/avatars/<slug>.jpg"`
  // if that slug is in okSlugs and doesn't already have a photo field.
  const objectRe = /\{\s*slug:\s*"([^"]+)"([^}]*)\}/g;
  let added = 0;
  let already = 0;

  const updated = tsSrc.replace(objectRe, (full, slug, rest) => {
    if (!okSlugs.has(slug)) return full;
    if (rest.includes("photo:")) {
      already++;
      return full;
    }
    added++;
    return `{ slug: "${slug}"${rest}, photo: "/avatars/${slug}.jpg" }`;
  });

  await fs.writeFile(TS, updated);
  console.log(`Added photo to ${added} researchers · ${already} already had one`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
