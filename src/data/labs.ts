// Labs are derived from RESEARCHERS: every PI leads a research group,
// so each researcher gets a corresponding Lab entry generated at build
// time. The curated list below provides OVERRIDES for ~20 well-known
// labs that have richer / specific names ("Sinclair Lab at the Paul F.
// Glenn Center") rather than the generic "{Last} Lab" fallback.
//
// Phase 1 OpenAlex ingestion will add postdocs + graduate students +
// staff scientists to each lab as members (not yet modelled here).

import { RESEARCHERS, type Researcher } from "./researchers";

export type Lab = {
  slug: string;
  name: string;
  pi: string;
  institute: string;
  country: string;
  focus: string;
  models: string[];
  // Direct references to the source data so pages can do O(1) lookups
  // instead of fuzzy matching 14k labs against 18k researchers.
  piSlug?: string;
  institutionId?: string;
};

// Overrides for labs with established / specific names.
// Keyed by researcher.slug → partial Lab overriding auto-derived fields.
const LAB_OVERRIDES: Record<string, Partial<Lab>> = {
  "steve-horvath": {
    name: "Horvath Group",
    institute: "Altos Labs",
    focus: "Epigenetic clocks across species; rejuvenation biomarkers",
  },
  "david-sinclair": {
    name: "Sinclair Lab (Paul F. Glenn Center, Harvard)",
    institute: "Harvard Medical School",
    focus: "Sirtuins, NAD+, information theory of aging, partial reprogramming",
  },
  "judith-campisi": {
    name: "Campisi Lab",
    institute: "Buck Institute",
    focus: "Cellular senescence and SASP biology",
  },
  "james-kirkland": {
    name: "Kirkland Lab",
    institute: "Mayo Clinic Kogod Center",
    focus: "Senolytics, senomorphics, cellular senescence translation",
  },
  "maria-blasco": {
    name: "Telomeres and Telomerase Group",
    institute: "CNIO Madrid",
    focus: "Telomere biology, telomerase gene therapy for aging and disease",
  },
  "vera-gorbunova": {
    name: "Gorbunova & Seluanov Lab",
    pi: "Vera Gorbunova / Andrei Seluanov",
    institute: "University of Rochester",
    focus: "Comparative biology of aging; naked mole rat; DNA repair",
  },
  "linda-partridge": {
    name: "Partridge Lab",
    institute: "UCL Institute of Healthy Ageing / Max Planck Cologne",
    focus: "Nutrient sensing and lifespan in Drosophila and mouse",
  },
  "matt-kaeberlein": {
    name: "Kaeberlein Lab / Dog Aging Project",
    institute: "Optispan / UW-affiliated",
    focus: "Rapamycin biology; companion-dog aging intervention",
  },
  "anne-brunet": {
    name: "Brunet Lab",
    institute: "Stanford University",
    focus: "Killifish and neural stem cell aging; FOXO/IGF signaling",
  },
  "tony-wyss-coray": {
    name: "Wyss-Coray Lab",
    institute: "Stanford University",
    focus: "Blood and brain aging, young-plasma rejuvenation, organ clocks",
  },
  "frank-madeo": {
    name: "Madeo Lab",
    institute: "University of Graz",
    focus: "Autophagy, spermidine, yeast chronological lifespan",
  },
  "ana-maria-cuervo": {
    name: "Cuervo Lab",
    institute: "Albert Einstein College of Medicine",
    focus: "Chaperone-mediated autophagy in aging and disease",
  },
  "thomas-rando": {
    name: "Rando Lab",
    institute: "UCLA Broad Stem Cell Center",
    focus: "Muscle stem cell aging; heterochronic parabiosis",
  },
  "amy-wagers": {
    name: "Wagers Lab",
    institute: "Harvard Stem Cell Institute",
    focus: "Blood and muscle stem cell aging; circulating factors",
  },
  "brian-kennedy": {
    name: "Kennedy Lab",
    institute: "NUS Centre for Healthy Longevity",
    focus: "Translating geroscience to humans; intervention pipelines",
  },
  "eric-verdin": {
    name: "Verdin Lab",
    institute: "Buck Institute",
    focus: "NAD+, sirtuins, mitochondrial biology of aging",
  },
  "hongjie-li": {
    name: "Li Lab (Aging Fly Cell Atlas)",
    institute: "Baylor College of Medicine",
    focus: "Single-cell aging atlases across species",
  },
};

function lastName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1];
}

function splitModels(model: string): string[] {
  return model
    .split(/[,/]/)
    .map((m) => m.trim())
    .filter((m) => m.length > 0);
}

function deriveLabFromResearcher(r: Researcher): Lab {
  const override = LAB_OVERRIDES[r.slug] ?? {};
  return {
    slug: `${r.slug}-lab`,
    name: override.name ?? `${lastName(r.name)} Lab`,
    pi: override.pi ?? r.name,
    institute: override.institute ?? r.affiliation ?? "",
    country: override.country ?? r.country,
    focus: override.focus ?? r.focus,
    models: override.models ?? splitModels(r.model),
    piSlug: r.slug,
    institutionId: r.institutionId,
  };
}

// Only PIs get a lab entry — postdocs and grad students belong under
// their PI's lab, not as separate labs.
export const LABS: Lab[] = RESEARCHERS
  .filter((r) => r.isPI)
  .map(deriveLabFromResearcher);
