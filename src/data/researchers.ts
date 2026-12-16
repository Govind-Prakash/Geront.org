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
  citedBy?: number;
  website?: string;
  twitter?: string;
  linkedin?: string;
  photo?: string;
  isPI?: boolean;
  piScore?: number;
  agingPaperCount?: number;
  careerSpanYears?: number;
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
