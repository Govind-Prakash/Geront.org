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
};

export const RESEARCHERS_LIST = data as ResearcherListItem[];
