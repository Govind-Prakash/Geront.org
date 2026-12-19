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

const RESEARCHER_CAP = 2000;

export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];

  // Researchers — top N by citedBy for lean payload; users searching
  // for long-tail researchers find them on /researchers directly.
  const topResearchers = [...RESEARCHERS]
    .sort((a, b) => (b.citedBy || 0) - (a.citedBy || 0))
    .slice(0, RESEARCHER_CAP);
  for (const r of topResearchers) {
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
