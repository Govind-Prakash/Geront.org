export type Researcher = {
  slug: string;
  name: string;
  country: string;
  focus: string;
  model: string;
  orcid?: string;
  openAlexId?: string;
  affiliation?: string;
  pubCount?: number;
  totalWorks?: number;
  citedBy?: number;
  website?: string;
  twitter?: string;
  linkedin?: string;
  photo?: string;
  bio?: string;
  bioSource?: string;
  isPI?: boolean;
  piScore?: number;
  piPromotedBy?: "geroind" | "threshold" | "topic-discovery";
  tier?: "featured" | "extended";
  // Only set when verified against an authoritative source (obituary from
  // institution, journal "in memoriam", AACR/society notice). Source URL
  // must be present and date must appear in the linked page's text.
  deceased?: boolean;
  deathDate?: string; // ISO date (YYYY-MM-DD)
  deathSource?: string; // URL where we verified the death date
  institutionId?: string;
  institutionName?: string;
  // Full list of current OpenAlex affiliations (last_known_institutions).
  // Joint appointments / dual-lab PIs have >1 entry. institutionId/Name
  // mirror the first entry for back-compat.
  institutionIds?: string[];
  institutionNames?: string[];
  focusTopicId?: string;
  focusTopicLabel?: string;
  niches?: string[];
  agingPaperCount?: number;
  careerSpanYears?: number;
  // Stage 1 aging-focus filter (see scripts/stage1-aging-focus-filter.mjs).
  // True if researcher has ≥1 paper in one of our 12 aging journals OR
  // is tagged in ≥2 of our 5 OpenAlex aging topics.
  isAgingFocused?: boolean;
};

// Hand-curated entries from geront.org/biogerontologists, enriched with
// ORCID + OpenAlex affiliation + sheet metadata (website, Twitter) +
// Wikipedia photos. Additional entries auto-pulled from OpenAlex via
// scripts/crawl-aging-works → aggregate → classify pipeline:
// aging researcher = ≥5 papers in dedicated aging journals;
// PI = career span ≥8y AND last-author ratio on recent papers ≥35%.
//
// Data lives in researchers-data.json to sidestep TypeScript's
// "union type too complex" error with 5000+ literal objects.
import data from "./researchers-data.json";

export const RESEARCHERS = data as Researcher[];
