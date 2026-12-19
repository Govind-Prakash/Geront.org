// Build a lean universal search index used by the map hero's typeahead.
//
// Server-side helper: combines entries across data files into a flat array
// of { category, name, slug, href, meta? }. Kept lean to avoid bloating the
// RSC payload that ships to the client.
//
// For researchers, caps at top 2000 by citation count. Users searching for
// obscure researchers can go to /researchers directly (all 18k there).

import { RESEARCHERS } from "@/data/researchers";
import { INSTITUTES } from "@/data/institutes";
import { COMPANIES } from "@/data/companies";
import { INVESTORS } from "@/data/investors";
import { THERAPEUTICS } from "@/data/therapeutics";
import { DIAGNOSTICS } from "@/data/diagnostics";
import { JOURNALS } from "@/data/journals";
import { TOPICS } from "@/data/topics";
import { UPCOMING_CONFERENCES } from "@/data/conferences";
import { OPPORTUNITIES } from "@/data/opportunities";

export type SearchCategory =
  | "Researchers"
  | "Institutes"
  | "Companies"
  | "Investors"
  | "Therapeutics"
  | "Diagnostics"
  | "Journals"
  | "Topics"
  | "Conferences"
  | "Opportunities";

export type SearchItem = {
  category: SearchCategory;
  name: string;
  href: string;
  meta?: string;
};

const NON_PI_CAP = 500;

export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];

  // Researchers: include ALL PIs (every lab head should be searchable
  // regardless of stale/missing citation data — e.g., Björn Schumacher
  // has a wrong citedBy=15 that would exclude him from a top-cited cap).
  // Add top N non-PIs by citations for coverage of famous co-authors.
  const pis = RESEARCHERS.filter((r) => r.isPI);
  const nonPis = RESEARCHERS.filter((r) => !r.isPI)
    .sort((a, b) => (b.citedBy || 0) - (a.citedBy || 0))
    .slice(0, NON_PI_CAP);
  const chosen = [...pis, ...nonPis];
  for (const r of chosen) {
    items.push({
      category: "Researchers",
      name: r.name,
      href: `/researchers/${r.slug}`,
      meta: r.institutionName || r.affiliation || r.country,
    });
  }

  for (const i of INSTITUTES) {
    items.push({
      category: "Institutes",
      name: i.name,
      href: `/institutes/${i.slug}`,
      meta: i.city && i.city !== "—" ? `${i.city}, ${i.country}` : i.country,
    });
  }

  for (const c of COMPANIES) {
    items.push({
      category: "Companies",
      name: c.name,
      href: `/companies#${c.slug}`,
      meta: c.focus,
    });
  }

  for (const i of INVESTORS) {
    items.push({
      category: "Investors",
      name: i.name,
      href: `/investors#${i.slug}`,
      meta: i.kind === "unknown" ? undefined : i.kind,
    });
  }

  for (const t of THERAPEUTICS) {
    items.push({
      category: "Therapeutics",
      name: t.name,
      href: `/therapeutics#${t.slug}`,
      meta: t.kind || t.modality,
    });
  }

  for (const d of DIAGNOSTICS) {
    items.push({
      category: "Diagnostics",
      name: d.name,
      href: `/diagnostics#${d.slug}`,
      meta: d.testType || d.kind,
    });
  }

  for (const j of JOURNALS) {
    items.push({
      category: "Journals",
      name: j.name,
      href: j.url || `/journals#${j.slug}`,
      meta: j.publisher,
    });
  }

  for (const t of TOPICS) {
    items.push({
      category: "Topics",
      name: t.name,
      href: `/topics/${t.slug}`,
      meta: t.tagline,
    });
  }

  for (const c of UPCOMING_CONFERENCES) {
    items.push({
      category: "Conferences",
      name: c.name,
      href: c.url || "/conferences",
      meta: `${c.city}, ${c.country}`,
    });
  }

  for (const o of OPPORTUNITIES) {
    items.push({
      category: "Opportunities",
      name: o.name,
      href: o.url || `/opportunities#${o.slug}`,
      meta: o.organizer,
    });
  }

  return items;
}
