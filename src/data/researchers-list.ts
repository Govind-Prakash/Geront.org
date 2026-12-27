// Slim researcher shape — list-view only. Ship this to client components
// instead of the full Researcher record (which is ~11MB uncompressed and
// includes bios, ORCIDs, institution arrays, etc. that list views don't use).
//
// Full Researcher data still available via `@/data/researchers` for server
// components (profile pages, API routes).
//
// Regenerate: `node scripts/build-researchers-list.mjs`

import data from "./researchers-list.json";

export type ResearcherListItem = {
  slug: string;
  name: string;
  country: string;
  focus: string;
  model: string;
  affiliation?: string;
  niches?: string[];
  isPI?: boolean;
  deceased?: boolean;
  photo?: string;
  agingPaperCount?: number;
  pubCount?: number;
  totalWorks?: number;
  citedBy?: number;
  // Stage 1 aging-focus filter result: true if the researcher meets at
  // least one strong aging-field signal (published in one of our 12
  // aging journals OR tagged in ≥2 of our 5 aging topics). False means
  // their only aging footprint is in a single adjacent topic (most
  // common: Autophagy or Senescence in a non-aging research context —
  // cancer, neurodegeneration, infection).
  // See scripts/stage1-aging-focus-filter.mjs.
  isAgingFocused?: boolean;
};

export const RESEARCHERS_LIST = data as ResearcherListItem[];
