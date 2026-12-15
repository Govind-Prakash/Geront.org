export type FundingProgram = {
  slug: string;
  name: string;
  funder: string;
  region: string;
  typicalAward: string;
  scope: string;
  url?: string;
};

export const FUNDING: FundingProgram[] = [
  { slug: "nia", name: "National Institute on Aging (NIA)", funder: "NIH", region: "USA", typicalAward: "R01 / R21 / U01 / P01", scope: "Primary US funder of aging and age-related disease research (~$4.5B/yr total budget)", url: "https://www.nia.nih.gov" },
  { slug: "nathan-shock-centers", name: "Nathan Shock Centers of Excellence", funder: "NIA / NIH", region: "USA (6 centers)", typicalAward: "Pilot grants ($25-50K) + core services", scope: "Infrastructure for biology-of-aging research; 6 NIA-funded centers", url: "https://www.nia.nih.gov/research/dab/nathan-shock-centers-excellence-basic-biology-aging" },
  { slug: "itp", name: "NIA Interventions Testing Program (ITP)", funder: "NIA / NIH", region: "USA (3 sites)", typicalAward: "In-kind compound testing in mouse lifespan assays", scope: "Submit candidate interventions for rigorous lifespan testing in genetically heterogeneous mice", url: "https://www.nia.nih.gov/research/dab/interventions-testing-program-itp" },
  { slug: "hevolution", name: "Hevolution Foundation", funder: "Saudi-backed independent foundation", region: "Global", typicalAward: "Multi-year, $M-scale programs; career-stage awards", scope: "One of the largest dedicated healthspan funders; backs academic and commercial programs", url: "https://hevolution.com" },
  { slug: "wellcome-leap-a3", name: "Wellcome Leap A3 (Advancing Adult Allostasis)", funder: "Wellcome Leap", region: "Global", typicalAward: "Program-scale, performer-based", scope: "Dynamic allostasis of physiological systems in aging; outcome-oriented program funding", url: "https://wellcomeleap.org/a3" },
  { slug: "horizon-ageing", name: "EU Horizon Europe — Health & Ageing Calls", funder: "European Commission", region: "EU", typicalAward: "Multi-country consortium grants (€M-scale)", scope: "Research & innovation actions targeting age-related disease, healthy aging, and demographics", url: "https://research-and-innovation.ec.europa.eu" },
  { slug: "impetus-grants", name: "Impetus Grants", funder: "Longevity philanthropy (Tyler Cowen, Patrick Collison, Andrew Steele et al.)", region: "Global", typicalAward: "$100K–$500K rapid-cycle", scope: "Fast, lightweight grants for high-upside aging-biology ideas", url: "https://impetusgrants.org" },
  { slug: "afar", name: "American Federation for Aging Research (AFAR)", funder: "Non-profit", region: "USA", typicalAward: "Early-career awards up to $125K", scope: "Grants for junior investigators and medical students in aging research", url: "https://afar.org" },
  { slug: "ellison-medical", name: "Ellison Medical Foundation (historical) / Buck Institute endowment", funder: "Larry Ellison", region: "USA", typicalAward: "Historic aging funding; successor programs via Buck", scope: "Historically one of the largest aging funders; closed to new grants in 2013 but legacy programs continue", url: "https://buckinstitute.org" },
  { slug: "ukri-ageing", name: "UKRI Healthy Ageing Challenge", funder: "UK Research and Innovation", region: "UK", typicalAward: "Program grants + innovation awards", scope: "Cross-disciplinary healthy aging research and translation", url: "https://www.ukri.org" },
];
