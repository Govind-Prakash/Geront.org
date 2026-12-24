// Patch researcher records with newly-added avatar photos + bios.
// Idempotent: re-running won't duplicate.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/researchers-data.json");

const PATCHES = [
  {
    slug: "noboru-mizushima",
    photo: "/avatars/noboru-mizushima.jpeg",
    bio:
      "Professor at the University of Tokyo Graduate School of Medicine. Co-founder of mammalian autophagy biology: defined the Atg gene family in mice and demonstrated that autophagy is essential for neonatal survival, nutrient adaptation, and lifespan extension across model organisms.",
  },
  {
    slug: "judith-campisi",
    photo: "/avatars/judith-campisi.jpeg",
    bio:
      "Late professor at the Buck Institute for Research on Aging. Pioneer of cellular senescence as a dual-role mechanism — tumor suppressor in young tissues, aging driver in old ones. Characterized the senescence-associated secretory phenotype (SASP), seeding the senolytics field.",
  },
  {
    slug: "alfred-lewis-goldberg",
    photo: "/avatars/alfred-lewis-goldberg.jpeg",
    bio:
      "Late professor of cell biology at Harvard Medical School. Discovered the role of the ubiquitin-proteasome system in intracellular protein degradation; his lab's work on proteasome inhibitors led to the clinical development of bortezomib for multiple myeloma. Foundational contributions to proteostasis in aging.",
  },
  {
    slug: "beth-levine",
    photo: "/avatars/beth-levine.jpg",
    bio:
      "Late professor at UT Southwestern Medical Center. Discovered Beclin-1, the first mammalian autophagy gene, and established its roles in tumor suppression, antiviral defense, and longevity. Showed that increased autophagy extends lifespan and protects against age-related disease.",
  },
  {
    slug: "zoltan-i-ungvari",
    photo: "/avatars/zoltan-i-ungvari.webp",
    bio:
      "Professor at the University of Oklahoma Health Sciences Center and Semmelweis University. Research focuses on cerebrovascular aging, blood-brain barrier dysfunction, and NAD+ biology in vascular aging and cognitive decline. Prominent voice on geroscience-guided interventions for age-related vascular disease.",
  },
  {
    slug: "xianqun-fan",
    photo: "/avatars/xianqun-fan.jpg",
    bio:
      "Professor at Shanghai Jiao Tong University School of Medicine and director at Shanghai Ninth People's Hospital. Research spans ophthalmic oncology, ocular adnexal disease, and age-related eye pathology, including work on cellular senescence in ocular tissues and tumor microenvironment aging.",
  },
];

async function main() {
  const list = JSON.parse(await fs.readFile(FILE, "utf8"));
  const bySlug = new Map(list.map((r) => [r.slug, r]));

  let patched = 0;
  const missing = [];
  for (const p of PATCHES) {
    const r = bySlug.get(p.slug);
    if (!r) {
      missing.push(p.slug);
      continue;
    }
    r.photo = p.photo;
    r.bio = p.bio;
    r.bioSource = "geront-curated";
    patched++;
    console.log(`  patched ${r.name.padEnd(28)} photo=${p.photo}`);
  }

  if (missing.length) {
    console.log(`\nSLUGS NOT FOUND: ${missing.join(", ")}`);
  }

  await fs.writeFile(FILE, JSON.stringify(list));
  console.log(`\n${patched}/${PATCHES.length} researchers patched`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
