import { RESEARCHERS, type Researcher } from "@/data/researchers";

export type RankedResearcher = Researcher & {
  score: number;
  rank: number;
  countryRank: number;
};

/**
 * v1 proxy score — computed from aggregate fields we have today
 * (no per-paper data, no author position, no FWCI).
 *
 *   score = citedBy × (agingPaperCount / pubCount)
 *
 * Reads as: "if the researcher's citations were distributed evenly
 * across their papers, how many citations would their aging subset
 * have attracted." Rewards both citation success and aging focus.
 *
 * This is NOT the final formula. See /methodology#rank-formula for
 * the target design. Will be replaced once per-paper enrichment
 * (author position, per-paper cites, journal, year) lands.
 */
export function v1Score(r: Researcher): number {
  const cites = r.citedBy ?? 0;
  const agingPapers = r.agingPaperCount ?? 0;
  const pubs = r.pubCount ?? r.totalWorks ?? 0;
  if (cites <= 0 || agingPapers <= 0 || pubs <= 0) return 0;
  const agingShare = Math.min(1, agingPapers / pubs);
  return Math.round(cites * agingShare);
}

function assignRanks(list: RankedResearcher[]): RankedResearcher[] {
  list.forEach((r, i) => {
    r.rank = i + 1;
  });
  const perCountry: Record<string, number> = {};
  for (const r of list) {
    const key = r.country || "Unknown";
    perCountry[key] = (perCountry[key] ?? 0) + 1;
    r.countryRank = perCountry[key];
  }
  return list;
}

export function buildLifetimeRanking(): RankedResearcher[] {
  const scored: RankedResearcher[] = RESEARCHERS.filter((r) => !r.deceased)
    .map((r) => ({ ...r, score: v1Score(r), rank: 0, countryRank: 0 }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
  return assignRanks(scored);
}

export function buildMemoriam(): RankedResearcher[] {
  const scored: RankedResearcher[] = RESEARCHERS.filter((r) => r.deceased)
    .map((r) => ({ ...r, score: v1Score(r), rank: 0, countryRank: 0 }))
    .sort((a, b) => b.score - a.score);
  return assignRanks(scored);
}
