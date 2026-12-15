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

  // Approach A expansion — 26 additional confirmed longevity biotechs
  // across senolytics, reprogramming, NAD+, mitochondrial, stem cell,
  // metabolic, and clinic categories.
  { slug: "rubedo-life-sciences", name: "Rubedo Life Sciences", city: "South San Francisco", country: "USA", founded: 2019, focus: "Precision senotherapeutics guided by single-cell transcriptomics", stage: "Preclinical", url: "https://rubedolife.com" },
  { slug: "dorian-therapeutics", name: "Dorian Therapeutics", city: "South San Francisco", country: "USA", founded: 2020, focus: "Senolytic small molecules targeting cellular senescence", stage: "Preclinical", url: "https://doriantx.com" },
  { slug: "oviva-therapeutics", name: "Oviva Therapeutics", city: "South San Francisco", country: "USA", founded: 2022, focus: "Reproductive longevity via Müllerian hormone biology; ovarian ageing", stage: "Preclinical", url: "https://ovivatherapeutics.com" },
  { slug: "clock-bio", name: "Clock.bio", city: "Cambridge", country: "UK", founded: 2023, focus: "Partial cellular reprogramming for rejuvenation (Horvath / Sinclair-adjacent)", stage: "Discovery", url: "https://clock.bio" },
  { slug: "deep-longevity", name: "Deep Longevity", city: "Hong Kong", country: "Hong Kong", founded: 2020, focus: "AI-driven aging clocks and digital biomarkers (spun from Insilico)", stage: "Platform", url: "https://deeplongevity.com" },
  { slug: "elysium-health", name: "Elysium Health", city: "New York", country: "USA", founded: 2014, focus: "NAD+ precursor supplementation and clinical aging biomarker products (Basis, Index, Matter)", stage: "Clinical", url: "https://elysiumhealth.com" },
  { slug: "chromadex", name: "ChromaDex", city: "Los Angeles", country: "USA", founded: 1999, focus: "Nicotinamide riboside (Niagen / Tru Niagen) with clinical trials", stage: "Clinical", url: "https://chromadex.com" },
  { slug: "nuchido", name: "Nuchido", city: "Newcastle upon Tyne", country: "UK", founded: 2017, focus: "NAD+ boosting combined with glutathione precursor stack", stage: "Clinical", url: "https://nuchido.com" },
  { slug: "khondrion", name: "Khondrion", city: "Nijmegen", country: "Netherlands", founded: 2012, focus: "Mitochondrial disease and ageing therapeutics (sonlicromanol)", stage: "Clinical", url: "https://khondrion.com" },
  { slug: "mitrix-bio", name: "Mitrix Bio", city: "San Diego", country: "USA", founded: 2021, focus: "Mitochondrial augmentation therapy — ex vivo expansion and transplantation", stage: "Preclinical", url: "https://mitrix.bio" },
  { slug: "minovia-therapeutics", name: "Minovia Therapeutics", city: "Haifa", country: "Israel", founded: 2015, focus: "Mitochondrial augmentation (MAT) for genetic and age-related disorders", stage: "Clinical", url: "https://minoviatx.com" },
  { slug: "l-nutra", name: "L-Nutra (ProLon)", city: "Los Angeles", country: "USA", founded: 2009, focus: "Fasting-mimicking diet (ProLon) with clinical trials in ageing + metabolic health (Valter Longo)", stage: "Clinical", url: "https://l-nutra.com" },
  { slug: "repair-biotechnologies", name: "Repair Biotechnologies", city: "Syracuse", country: "USA", founded: 2018, focus: "Cholesterol degradation platform for atherosclerosis and age-related arterial disease", stage: "Preclinical", url: "https://repairbiotechnologies.com" },
  { slug: "longeveron", name: "Longeveron", city: "Miami", country: "USA", founded: 2017, focus: "Lomecel-B mesenchymal stem cells for Alzheimer's, frailty, HLHS (NASDAQ: LGVN)", stage: "Clinical", url: "https://longeveron.com" },
  { slug: "mesoblast", name: "Mesoblast", city: "Melbourne", country: "Australia", founded: 2004, focus: "Mesenchymal lineage cell therapies, approved product remestemcel-L (NASDAQ: MESO)", stage: "Clinical", url: "https://mesoblast.com" },
  { slug: "saliogen", name: "SalioGen Therapeutics", city: "Lexington", country: "USA", founded: 2020, focus: "Gene Coding (Saliogase) technology for genetic and age-related metabolic disease", stage: "Preclinical", url: "https://saliogen.com" },
  { slug: "fauna-bio", name: "Fauna Bio", city: "Emeryville", country: "USA", founded: 2018, focus: "Comparative genomics of hibernating and long-lived mammals for drug discovery", stage: "Platform", url: "https://faunabio.com" },
  { slug: "fountain-life", name: "Fountain Life", city: "Naples", country: "USA", founded: 2021, focus: "Preventive longevity clinics with advanced diagnostics (Diamandis-affiliated)", stage: "Platform", url: "https://fountainlife.com" },
  { slug: "celmatix", name: "Celmatix", city: "New York", country: "USA", founded: 2009, focus: "Ovarian ageing and reproductive longevity therapeutics", stage: "Preclinical", url: "https://celmatix.com" },
  { slug: "yuva-biosciences", name: "Yuva Biosciences", city: "Birmingham, AL", country: "USA", founded: 2020, focus: "Mitochondrial longevity therapeutics; UAB-spinout for skin + metabolic ageing", stage: "Preclinical", url: "https://yuvabio.com" },
  { slug: "revel-pharmaceuticals", name: "Revel Pharmaceuticals", city: "Berkeley", country: "USA", founded: 2020, focus: "Glucosepane AGE crosslink breakers to reverse arterial stiffening", stage: "Preclinical", url: "https://revelpharma.com" },
  { slug: "verge-genomics", name: "Verge Genomics", city: "San Francisco", country: "USA", founded: 2015, focus: "AI-driven CNS drug discovery including ALS, Parkinson's and neuroageing", stage: "Clinical", url: "https://vergegenomics.com" },
  { slug: "youthbio-therapeutics", name: "YouthBio Therapeutics", city: "Boston", country: "USA", founded: 2021, focus: "Partial reprogramming via mRNA/gene therapy for brain and tissue ageing", stage: "Preclinical", url: "https://youthbiotx.com" },
  { slug: "cellage", name: "CellAge", city: "Edinburgh", country: "UK", founded: 2016, focus: "Senolytic drug discovery and synthetic-biology senescent cell identification", stage: "Preclinical", url: "https://cellage.net" },
  { slug: "ponce-de-leon-health", name: "Ponce de Leon Health", city: "Fort Myers", country: "USA", founded: 2018, focus: "Calcium alpha-ketoglutarate (Rejuvant) with observational DNAm biomarker data", stage: "Platform", url: "https://poncedeleonhealth.com" },
  { slug: "methuselah-foundation", name: "Methuselah Foundation", city: "Springfield, VA", country: "USA", founded: 2001, focus: "Longevity research philanthropy and prize-based programs", stage: "Discovery", url: "https://www.methuselahfoundation.org" },
];
