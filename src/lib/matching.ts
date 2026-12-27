// Fuzzy matching helpers for joining our curated datasets
// at build time. All pure functions — no runtime side effects.

import type { Researcher } from "@/data/researchers";
import type { Lab } from "@/data/labs";
import type { Institute } from "@/data/institutes";
import type { Company } from "@/data/companies";
import type { Trial } from "@/data/trials";
import type { Clock } from "@/data/clocks";
import type { Dataset } from "@/data/datasets";

// ---------- Tokenization ----------

const STOPWORDS = new Set([
  "the", "of", "for", "and", "on", "in", "at", "to", "a", "an",
  "institute", "center", "centre", "university", "college", "school",
  "research", "laboratory", "lab", "department", "dept",
]);

function tokenize(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .split(/\s+/)
      .filter((t) => t.length > 1 && !STOPWORDS.has(t))
  );
}

function tokenOverlap(a: string, b: string): number {
  const ta = tokenize(a);
  const tb = tokenize(b);
  if (!ta.size || !tb.size) return 0;
  let hits = 0;
  for (const t of ta) if (tb.has(t)) hits++;
  return hits / Math.min(ta.size, tb.size);
}

// ---------- Researchers → Institute ----------

// Exact OpenAlex ID intersection. A researcher matches if ANY of their
// OpenAlex current affiliation IDs (institutionIds[], populated from
// last_known_institutions) is in the institute's canonical ID set.
//
// Replaces the previous fuzzy tokenOverlap matcher which produced 30-70%
// false positives (Buck Institute's page listed NIA + FLI; MIT Glenn
// Center listed 0 real MIT researchers). The fuzzy approach matched on
// any shared stem word ("aging", "biology", "max", "planck").
//
// Institutes without openAlexIds (sub-centers OpenAlex doesn't model as
// distinct entities: Harvard Glenn, MIT Glenn, Nathan Shock Centers, UCL
// Healthy Ageing, etc.) return [] — honest empty state. We deliberately
// don't fall back to a parent-university ID because that would list
// every parent-university researcher (the exact problem being fixed).
export function matchResearchersByInstitute(
  institute: Institute,
  researchers: Researcher[]
): Researcher[] {
  const ids = new Set(institute.openAlexIds ?? []);
  if (ids.size === 0) return [];
  return researchers.filter((r) => {
    const rids =
      r.institutionIds && r.institutionIds.length > 0
        ? r.institutionIds
        : r.institutionId
        ? [r.institutionId]
        : [];
    return rids.some((id) => ids.has(id));
  });
}

// Back-compat alias so existing imports (institutes/[slug] and
// researchers/[slug] pages) keep working until their next edit.
export const matchResearchersByAffiliation = matchResearchersByInstitute;

// ---------- Labs → Institute ----------

// Labs still carry an institute-name string, not an OpenAlex ID. Keep
// token-based matching but switch divisor from min() to max() to cut
// false positives. Future: add openAlexId to the Lab schema and use
// exact intersection here too.
export function matchLabsByInstitute(
  institute: Institute,
  labs: Lab[]
): Lab[] {
  return labs.filter((l) => strictTokenOverlap(l.institute, institute.name) >= 0.6);
}

function strictTokenOverlap(a: string, b: string): number {
  const ta = tokenize(a);
  const tb = tokenize(b);
  if (!ta.size || !tb.size) return 0;
  let hits = 0;
  for (const t of ta) if (tb.has(t)) hits++;
  return hits / Math.max(ta.size, tb.size);
}

// ---------- Researchers → Institute (reverse: find the institute for a researcher) ----------

// Finds the first curated institute whose openAlexIds intersects with
// researcher.institutionIds[]. Used for the "Institute (matched)" sidebar
// badge on researcher profiles.
export function findInstituteForResearcher(
  researcher: Researcher,
  institutes: Institute[]
): Institute | null {
  const rids =
    researcher.institutionIds && researcher.institutionIds.length > 0
      ? researcher.institutionIds
      : researcher.institutionId
      ? [researcher.institutionId]
      : [];
  if (rids.length === 0) return null;
  const rset = new Set(rids);
  for (const inst of institutes) {
    if (!inst.openAlexIds) continue;
    if (inst.openAlexIds.some((id) => rset.has(id))) return inst;
  }
  return null;
}

export function findInstituteForLab(
  lab: Lab,
  institutes: Institute[]
): Institute | null {
  let best: Institute | null = null;
  let bestScore = 0;
  for (const inst of institutes) {
    const score = tokenOverlap(lab.institute, inst.name);
    if (score > bestScore && score >= AFFILIATION_MATCH_THRESHOLD) {
      best = inst;
      bestScore = score;
    }
  }
  return best;
}

export function findResearcherByName(
  name: string,
  researchers: Researcher[]
): Researcher | null {
  // "James Kirkland" → first exact-case-insensitive match, then token-overlap
  const n = name.trim().toLowerCase();
  const exact = researchers.find((r) => r.name.toLowerCase() === n);
  if (exact) return exact;
  // fallback: token overlap >= 0.75
  let best: Researcher | null = null;
  let bestScore = 0;
  for (const r of researchers) {
    const score = tokenOverlap(name, r.name);
    if (score > bestScore && score >= 0.75) {
      best = r;
      bestScore = score;
    }
  }
  return best;
}

// ---------- Topic → Entities ----------

// Lightweight synonym expansion so "senolytics" also matches "senescence"
const TOPIC_SYNONYMS: Record<string, string[]> = {
  senolytics: ["senolytic", "senescence", "senescent", "sasp"],
  "epigenetic-clocks": ["epigenetic clock", "aging clock", "dnam", "horvath", "grimage", "phenoage", "dunedinpace", "methylation age"],
  "cellular-reprogramming": ["reprogramming", "yamanaka", "ipsc", "oskm", "osk"],
  "mtor-rapamycin": ["mtor", "rapamycin", "sirolimus", "torc1"],
  "nad-metabolism": ["nad+", "nad", "nmn", "nicotinamide", "nr ", "sirtuin"],
  autophagy: ["autophagy", "mitophagy", "lc3"],
  sasp: ["sasp", "secretory phenotype", "senescence-associated"],
  "telomere-biology": ["telomere", "telomerase"],
  "mitochondrial-dysfunction": ["mitochondria", "mitochondrial", "mitochond", "mtdna"],
  "hallmarks-of-aging": ["hallmarks of aging", "hallmark"],
  "stem-cell-exhaustion": ["stem cell", "stem cells", "regenerat"],
  proteostasis: ["proteostasis", "protein homeostasis", "chaperone", "upr"],
  "crispr-geroscience": ["crispr", "gene editing", "gene therapy"],
  centenarians: ["centenarian", "exceptional longevity", "supercentenarian"],
  "metformin-geroscience": ["metformin", "tame"],
};

export function matchByTopic<T extends { focus?: string } | { intervention?: string; outcome?: string } | { purpose?: string } | { modality?: string }>(
  items: T[],
  topicSlug: string,
  topicName: string
): T[] {
  const hay = [...(TOPIC_SYNONYMS[topicSlug] ?? []), topicName].map((s) => s.toLowerCase());
  return items.filter((item) => {
    const combined = [
      (item as { focus?: string }).focus ?? "",
      (item as { intervention?: string }).intervention ?? "",
      (item as { outcome?: string }).outcome ?? "",
      (item as { purpose?: string }).purpose ?? "",
      (item as { modality?: string }).modality ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return hay.some((h) => combined.includes(h));
  });
}

// Specialised: researchers → topic
// Prefers exact match against researcher.niches (derived from paper titles,
// vocab from scripts/derive-niches.mjs). Falls back to token/synonym match
// for topics without a niche mapping.
export function matchResearchersByTopic(
  researchers: Researcher[],
  topicSlug: string,
  topicName: string,
  niche?: string
): Researcher[] {
  if (niche) {
    return researchers.filter((r) => r.niches?.includes(niche));
  }
  return matchByTopic(researchers, topicSlug, topicName) as Researcher[];
}

export function matchLabsByTopic(
  labs: Lab[],
  topicSlug: string,
  topicName: string
): Lab[] {
  return matchByTopic(labs, topicSlug, topicName) as Lab[];
}

export function matchCompaniesByTopic(
  companies: Company[],
  topicSlug: string,
  topicName: string
): Company[] {
  return matchByTopic(companies, topicSlug, topicName) as Company[];
}

export function matchTrialsByTopic(
  trials: Trial[],
  topicSlug: string,
  topicName: string
): Trial[] {
  return matchByTopic(trials, topicSlug, topicName) as Trial[];
}

export function matchClocksByTopic(
  clocks: Clock[],
  topicSlug: string,
  topicName: string
): Clock[] {
  return matchByTopic(clocks, topicSlug, topicName) as Clock[];
}

export function matchDatasetsByTopic(
  datasets: Dataset[],
  topicSlug: string,
  topicName: string
): Dataset[] {
  return matchByTopic(datasets, topicSlug, topicName) as Dataset[];
}

// ---------- Ranking ----------

export function sortByPubs<T extends { pubCount?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (b.pubCount ?? 0) - (a.pubCount ?? 0));
}

export function topN<T>(items: T[], n: number): T[] {
  return items.slice(0, n);
}
