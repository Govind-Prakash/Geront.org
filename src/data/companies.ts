export type Company = {
  slug: string;
  name: string;
  city: string;
  country: string;
  founded: number;
  focus: string;
  stage: "Discovery" | "Preclinical" | "Clinical" | "Platform";
  url: string;
};

export const COMPANIES: Company[] = [
  { slug: "altos-labs", name: "Altos Labs", city: "San Francisco / Cambridge", country: "USA / UK", founded: 2022, focus: "Cellular rejuvenation via partial reprogramming (Yamanaka factors)", stage: "Discovery", url: "https://altoslabs.com" },
  { slug: "calico", name: "Calico Life Sciences", city: "South San Francisco", country: "USA", founded: 2013, focus: "Fundamental biology of aging and age-related diseases (Alphabet-backed)", stage: "Platform", url: "https://www.calicolabs.com" },
  { slug: "newlimit", name: "NewLimit", city: "San Francisco", country: "USA", founded: 2021, focus: "Epigenetic reprogramming of hepatocytes and T cells", stage: "Preclinical", url: "https://newlimit.com" },
  { slug: "retro-biosciences", name: "Retro Biosciences", city: "Redwood City", country: "USA", founded: 2021, focus: "Cellular reprogramming, autophagy, and plasma-derived rejuvenation", stage: "Preclinical", url: "https://retro.bio" },
  { slug: "loyal", name: "Loyal", city: "San Francisco", country: "USA", founded: 2019, focus: "Lifespan extension drugs for dogs (FDA reasonable-expectation-of-effectiveness)", stage: "Clinical", url: "https://loyalfordogs.com" },
  { slug: "bioage-labs", name: "BioAge Labs", city: "Richmond", country: "USA", founded: 2015, focus: "Human longevity cohort data to pick targets; NLRP3 / autophagy pipeline", stage: "Clinical", url: "https://bioagelabs.com" },
  { slug: "gero", name: "Gero", city: "Singapore / Nicosia", country: "Singapore / Cyprus", founded: 2013, focus: "AI on biobank data for aging targets; NAFLD lead program", stage: "Clinical", url: "https://gero.ai" },
  { slug: "insilico-medicine", name: "Insilico Medicine", city: "Hong Kong", country: "Hong Kong", founded: 2014, focus: "Generative AI drug discovery for IPF, fibrosis, oncology, aging", stage: "Clinical", url: "https://insilico.com" },
  { slug: "rejuvenate-bio", name: "Rejuvenate Bio", city: "San Diego", country: "USA", founded: 2018, focus: "Gene therapies for age-related diseases, starting in dogs", stage: "Preclinical", url: "https://www.rejuvenatebio.com" },
  { slug: "formation-bio", name: "Formation Bio", city: "New York", country: "USA", founded: 2016, focus: "AI-powered clinical trial acceleration platform", stage: "Platform", url: "https://www.formation.bio" },
  { slug: "shift-bioscience", name: "Shift Bioscience", city: "Cambridge", country: "UK", founded: 2017, focus: "Single-cell epigenetic clocks + safe rejuvenation screening", stage: "Preclinical", url: "https://shiftbioscience.com" },
  { slug: "elevian", name: "Elevian", city: "Allston", country: "USA", founded: 2017, focus: "Recombinant GDF11 for stroke recovery and aging", stage: "Clinical", url: "https://www.elevian.com" },
  { slug: "life-biosciences", name: "Life Biosciences", city: "Boston", country: "USA", founded: 2017, focus: "Partial reprogramming for age-related vision loss (optic neuropathy)", stage: "Preclinical", url: "https://lifebiosciences.com" },
  { slug: "juvenescence", name: "Juvenescence", city: "Douglas", country: "Isle of Man / UK", founded: 2017, focus: "Longevity portfolio holding company with multiple programs", stage: "Platform", url: "https://juvenescence.ai" },
  { slug: "unity-biotech", name: "UNITY Biotechnology", city: "South San Francisco", country: "USA", founded: 2011, focus: "Senolytics; UBX1325 for diabetic macular edema and AMD", stage: "Clinical", url: "https://unitybiotechnology.com" },
  { slug: "rejuvenate-therapeutics", name: "Rejuveron", city: "Zurich", country: "Switzerland", founded: 2020, focus: "Portfolio of longevity programs including senescence and inflammation", stage: "Preclinical", url: "https://rejuveron.com" },
  { slug: "genflow", name: "Genflow Biosciences", city: "London", country: "UK", founded: 2020, focus: "SIRT6 gene therapy for MASH/NAFLD and canine aging", stage: "Clinical", url: "https://genflowbio.com" },
  { slug: "tornado-therapeutics", name: "Tornado Therapeutics", city: "Boston", country: "USA", founded: 2022, focus: "Senomorphic approach to inflammation and age-related disease", stage: "Discovery", url: "https://tornado.bio" },
  { slug: "turn-biotechnologies", name: "Turn Biotechnologies", city: "Mountain View", country: "USA", founded: 2018, focus: "mRNA-based epigenetic reprogramming (ERA technology)", stage: "Preclinical", url: "https://www.turn.bio" },
  { slug: "immusoft", name: "Immusoft", city: "Seattle", country: "USA", founded: 2009, focus: "B-cell-based gene therapy platform (ISD-101 for MPS I)", stage: "Clinical", url: "https://immusoft.com" },
  { slug: "nclarity", name: "Clarity Pharmaceuticals / BioSplice", city: "Various", country: "USA", founded: 2008, focus: "Wnt pathway modulators for osteoarthritis (SM04690 / lorecivivint)", stage: "Clinical", url: "https://biosplice.com" },
  { slug: "spring-discovery", name: "Spring Discovery", city: "Oakland", country: "USA", founded: 2019, focus: "High-throughput AI-driven screening of aging-modulating compounds", stage: "Platform", url: "https://springdisc.com" },
  { slug: "novos-labs", name: "NOVOS Labs", city: "New York", country: "USA", founded: 2020, focus: "Over-the-counter longevity supplement science and research", stage: "Platform", url: "https://novoslabs.com" },
  { slug: "arda-therapeutics", name: "Arda Therapeutics", city: "San Francisco", country: "USA", founded: 2022, focus: "Precision senolytics guided by single-cell transcriptomics", stage: "Preclinical", url: "https://ardatx.com" },
  { slug: "cambrian-biopharma", name: "Cambrian Biopharma", city: "New York", country: "USA", founded: 2019, focus: "Portfolio of aging-biology companies (DeuteRx, Bessor, Atro)", stage: "Platform", url: "https://cambrianbio.com" },

  // Merged from geront.org/companies-and-organisations curated list
  { slug: "human-longevity", name: "Human Longevity, Inc.", city: "San Diego", country: "USA", founded: 2013, focus: "Personalized precision medicine using whole-genome and deep phenotyping (Craig Venter)", stage: "Platform", url: "https://www.humanlongevity.com" },
  { slug: "sens-rf", name: "SENS Research Foundation", city: "Mountain View", country: "USA", founded: 2009, focus: "Rejuvenation biotechnology research (Aubrey de Grey-led origins)", stage: "Discovery", url: "https://www.sens.org" },
  { slug: "magnitude-biosciences", name: "Magnitude Biosciences", city: "Durham", country: "UK", founded: 2018, focus: "C. elegans high-throughput drug screening services for aging and neurological indications", stage: "Platform", url: "https://magnitudebiosciences.com" },
  { slug: "proteostasis-therapeutics", name: "Proteostasis Therapeutics", city: "Boston", country: "USA", founded: 2008, focus: "Proteostasis-targeted therapeutics for CF and rare disease (now Yumanity)", stage: "Clinical", url: "https://www.proteostasis.com" },
  { slug: "navitor", name: "Navitor Pharmaceuticals", city: "Cambridge", country: "USA", founded: 2014, focus: "mTORC1 modulators for CNS, muscle, and depression indications", stage: "Clinical", url: "https://www.navitorpharma.com" },
  { slug: "restorbio", name: "resTORbio", city: "Boston", country: "USA", founded: 2017, focus: "mTORC1 inhibitors for age-related diseases (RTB101); merged into Adicet 2020", stage: "Clinical", url: "https://www.restorbio.com" },
  { slug: "metrobiotech", name: "MetroBiotech", city: "Worcester", country: "USA", founded: 2015, focus: "Next-generation NAD+ precursors (MIB-626)", stage: "Clinical", url: "https://www.metrobiotech.com" },
  { slug: "senolytx", name: "Senolytx", city: "Barcelona", country: "Spain / USA", founded: 2019, focus: "Senolytics discovery platform", stage: "Preclinical", url: "https://senolytx.com" },
  { slug: "selphagy-therapeutics", name: "Selphagy Therapeutics", city: "Boston", country: "USA", founded: 2019, focus: "Chaperone-mediated autophagy activators (Life Biosciences portfolio)", stage: "Preclinical", url: "https://lifebiosciences.com/companies" },
  { slug: "jumpstart-fertility", name: "Jumpstart Fertility", city: "Boston / Sydney", country: "USA / Australia", founded: 2019, focus: "NAD+-based oocyte quality restoration (Life Biosciences portfolio)", stage: "Preclinical", url: "https://lifebiosciences.com/companies" },
  { slug: "spotlight-biosciences", name: "Spotlight Biosciences", city: "Boston", country: "USA", founded: 2019, focus: "AI-driven target discovery for aging and complex disease", stage: "Platform", url: "https://spotlightbio.com" },
  { slug: "animal-biosciences", name: "Animal Biosciences", city: "Boston", country: "USA", founded: 2019, focus: "Longevity interventions for companion animals (Life Biosciences portfolio)", stage: "Preclinical", url: "https://lifebiosciences.com/companies" },
  { slug: "continuum-biosciences", name: "CONTINUUM Biosciences", city: "London", country: "UK", founded: 2017, focus: "Mitochondrial and metabolic function in age-related disease", stage: "Preclinical", url: "https://www.continuumbiosciences.com" },
  { slug: "daphnia-labs", name: "Daphnia Labs", city: "Cambridge", country: "USA", founded: 2019, focus: "Daphnia-based rapid drug screening for aging phenotypes", stage: "Platform", url: "https://www.daphnia-labs.com" },
  { slug: "samsara-therapeutics", name: "Samsara Therapeutics", city: "Oxford", country: "UK", founded: 2019, focus: "Autophagy inducers targeting age-related diseases", stage: "Preclinical", url: "https://www.samsaratherapeutics.com" },
  { slug: "antoxerene", name: "Antoxerene", city: "Boston", country: "USA", founded: 2018, focus: "Small-molecule modulators of protein-protein interactions in aging pathways", stage: "Preclinical", url: "https://antoxerene.com" },
  { slug: "cleara-biotech", name: "Cleara Biotech", city: "Utrecht", country: "Netherlands", founded: 2019, focus: "FOXO4-p53 peptide senolytics (Peter de Keizer)", stage: "Preclinical", url: "https://www.clearabiotech.com" },
  { slug: "oisin-biotechnologies", name: "Oisin Biotechnologies", city: "Cambridge", country: "USA", founded: 2015, focus: "p16-INK4a-triggered senolytic gene therapy (lipid nanoparticle delivery)", stage: "Preclinical", url: "https://www.oisinbio.com" },
  { slug: "proclara-biosciences", name: "Proclara Biosciences", city: "Boston", country: "USA", founded: 2011, focus: "Ig fusion therapeutics targeting misfolded proteins in neurodegeneration", stage: "Clinical", url: "https://www.proclarabio.com" },
  { slug: "amazentis", name: "Amazentis", city: "Lausanne", country: "Switzerland", founded: 2007, focus: "Urolithin A (Mitopure) mitophagy-activating supplements and therapeutics", stage: "Clinical", url: "https://www.amazentis.com" },
  { slug: "nemalife", name: "NemaLife Inc.", city: "Lubbock", country: "USA", founded: 2016, focus: "Microfluidic C. elegans platforms for lifespan drug screening", stage: "Platform", url: "https://www.nemalifeinc.com" },
  { slug: "betterhumans", name: "Betterhumans", city: "—", country: "USA", founded: 1998, focus: "Human-trial platform for longevity interventions (historical)", stage: "Discovery", url: "https://www.betterhumans.org" },
  { slug: "bioquark", name: "Bioquark Inc.", city: "Philadelphia", country: "USA", founded: 2007, focus: "Combinatorial biologics for regeneration and reprogramming (controversial)", stage: "Discovery", url: "https://www.bioquark.com" },
];
