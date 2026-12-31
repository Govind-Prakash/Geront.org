import {
  RESEARCHERS_LIST as RESEARCHERS,
  type ResearcherListItem as Researcher,
} from "@/data/researchers-list";
import timeScores from "@/data/researcher-time-scores.json";

export type RankedResearcher = Researcher & {
  score: number;
  secondary: number; // e.g. paper count for the window
  rank: number;
  countryRank: number;
};

export type RankView = "lifetime" | "5y" | "2025" | "memoriam";

type TimeScore = {
  score5y: number;
  paperCount5y: number;
  score2025: number;
  paperCount2025: number;
};

const TIME: Record<string, TimeScore> = timeScores as Record<string, TimeScore>;

/**
 * Lifetime v1 proxy:
 *   score = citedBy × (agingPaperCount / pubCount)
 * No per-paper author position / IF / year weighting yet; see
 * /methodology/ranking#rank-v1 for the target formula.
 */
export function v1Score(r: Researcher): number {
  const cites = r.citedBy ?? 0;
  const agingPapers = r.agingPaperCount ?? 0;
  const pubs = r.pubCount ?? r.totalWorks ?? 0;
  if (cites <= 0 || agingPapers <= 0 || pubs <= 0) return 0;
  return Math.round(cites * Math.min(1, agingPapers / pubs));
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

function build(
  scoreFn: (r: Researcher) => number,
  secondaryFn: (r: Researcher) => number,
  includeDeceased: boolean
): RankedResearcher[] {
  const scored: RankedResearcher[] = RESEARCHERS.filter((r) => {
    if (includeDeceased ? !r.deceased : r.deceased) return false;
    // Rank is a declarative leaderboard of the top aging-focused
    // researchers. Aging-adjacent researchers (mechanism biologists
    // whose work underlies aging-relevant Hallmarks but who don't
    // study aging as their primary research program — Mizushima,
    // Horvitz, Ciechanover, Beth Levine, etc.) do not belong in a
    // leaderboard about aging research even though they remain
    // discoverable via /researchers (Scope toggle) and direct URLs.
    //
    // Keep researchers whose flag was never set (61 hand-curated
    // entries without openAlexId). Exclude only explicit `false`.
    if (r.isAgingFocused === false) return false;
    return true;
  })
    .map((r) => ({
      ...r,
      score: scoreFn(r),
      secondary: secondaryFn(r),
      rank: 0,
      countryRank: 0,
    }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || b.secondary - a.secondary);
  return assignRanks(scored);
}

export function buildRanking(view: RankView): RankedResearcher[] {
  switch (view) {
    case "5y":
      return build(
        (r) => TIME[r.slug]?.score5y ?? 0,
        (r) => TIME[r.slug]?.paperCount5y ?? 0,
        false
      );
    case "2025":
      return build(
        (r) => TIME[r.slug]?.score2025 ?? 0,
        (r) => TIME[r.slug]?.paperCount2025 ?? 0,
        false
      );
    case "memoriam":
      return build(
        (r) => v1Score(r),
        (r) => r.agingPaperCount ?? 0,
        true
      );
    case "lifetime":
    default:
      return build(
        (r) => v1Score(r),
        (r) => r.agingPaperCount ?? 0,
        false
      );
  }
}
