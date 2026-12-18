export type Conference = {
  slug: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  startDate: string;
  endDate: string;
};

export const UPCOMING_CONFERENCES: Conference[] = [
  { slug: "ardd-2027", name: "Aging Research & Drug Discovery (ARDD) 2027", city: "Copenhagen", country: "Denmark", lat: 55.6761, lng: 12.5683, startDate: "2027-08-23", endDate: "2027-08-27" },
  { slug: "gsa-2026", name: "Gerontological Society of America Annual Meeting", city: "New Orleans", country: "USA", lat: 29.9511, lng: -90.0715, startDate: "2027-11-12", endDate: "2027-11-15" },
  { slug: "cshl-aging-2027", name: "Cold Spring Harbor Aging Meeting", city: "Cold Spring Harbor", country: "USA", lat: 40.8679, lng: -73.4707, startDate: "2027-09-28", endDate: "2027-10-02" },
  { slug: "grc-aging-2027", name: "Gordon Research Conference on Aging", city: "Les Diablerets", country: "Switzerland", lat: 46.3487, lng: 7.1870, startDate: "2027-07-11", endDate: "2027-07-16" },
  { slug: "embo-aging-2027", name: "EMBO Molecular Mechanisms of Ageing", city: "Heidelberg", country: "Germany", lat: 49.3988, lng: 8.6724, startDate: "2027-06-20", endDate: "2027-06-24" },
  { slug: "longevity-summit-2027", name: "Longevity Summit Dublin", city: "Dublin", country: "Ireland", lat: 53.3498, lng: -6.2603, startDate: "2027-05-15", endDate: "2027-05-17" },
  { slug: "keystone-aging-2027", name: "Keystone Symposia on Aging", city: "Vancouver", country: "Canada", lat: 49.2827, lng: -123.1207, startDate: "2027-03-14", endDate: "2027-03-18" },

  // Added from agingbio.app (used with permission from Karl Pfleger)
  { slug: "proteostasis-shaping-health-span-from-protein-folding-to-fai", name: "Proteostasis shaping health span: from protein folding to failure", city: "Ericeira", country: "Portugal", lat: 0, lng: 0, startDate: "2026-11-09", endDate: "2026-11-13" },
  { slug: "aged-hematopoiesis-myeloid-leukemia-molecular-medicine-insig", name: "Aged hematopoiesis & myeloid leukemia: molecular medicine insights", city: "Kolkata", country: "India", lat: 0, lng: 0, startDate: "2026-11-16", endDate: "2026-11-19" },
  { slug: "longevity-nation", name: "Longevity Nation", city: "Tel Aviv", country: "Israel", lat: 0, lng: 0, startDate: "2026-11-23", endDate: "2026-11-24" },
  { slug: "2026-asmb-workshop-on-basement-membranes", name: "2026 ASMB Workshop on Basement Membranes", city: "Manchester", country: "United Kingdom", lat: 0, lng: 0, startDate: "2026-12-02", endDate: "2026-12-05" },
  { slug: "developmental-biology-organizing-principles-of-growth-form-a", name: "Developmental Biology: Organizing Principles of Growth, Form, and Regeneration Driving Transformative Applications", city: "Lucca", country: "Italy", lat: 0, lng: 0, startDate: "2027-01-17", endDate: "2027-01-22" },
  { slug: "fibronectin-integrins-and-related-molecules-molecular-discov", name: "Fibronectin, Integrins and Related Molecules: Molecular Discovery and Disease Mechanisms", city: "California", country: "USA", lat: 0, lng: 0, startDate: "2027-02-07", endDate: "2027-02-12" },
  { slug: "autophagy-in-health-and-disease-from-mechanisms-to-therapeut", name: "Autophagy in Health and Disease: From Mechanisms to Therapeutics", city: "Alberta", country: "Canada", lat: 0, lng: 0, startDate: "2027-02-08", endDate: "2027-02-11" },
  { slug: "induced-proximity-and-targeted-protein-degradation-emerging-", name: "Induced Proximity and Targeted Protein Degradation: Emerging Technologies and Therapeutic Applications", city: "Alberta", country: "Canada", lat: 0, lng: 0, startDate: "2027-02-08", endDate: "2027-02-11" },
  { slug: "emerging-cell-therapies-a-new-era-of-regenerative-medicine", name: "Emerging Cell Therapies: A New Era of Regenerative Medicine", city: "Monte Carlo", country: "Monaco", lat: 0, lng: 0, startDate: "2027-02-21", endDate: "2027-02-24" },
  { slug: "fibrosis-frontiers-from-basic-mechanisms-to-precision-therap", name: "Fibrosis Frontiers: From Basic Mechanisms to Precision Therapies", city: "Colorado", country: "USA", lat: 0, lng: 0, startDate: "2027-03-01", endDate: "2027-03-04" },
  { slug: "somatic-mosaicism-in-human-development-aging-and-diseases", name: "Somatic Mosaicism in Human Development, Aging, and Diseases", city: "British Columbia", country: "Canada", lat: 0, lng: 0, startDate: "2027-03-07", endDate: "2027-03-10" },
  { slug: "cell-competition-fitness-diversity-and-adaptation-across-sca", name: "Cell Competition: Fitness, Diversity, and Adaptation Across Scales and Species", city: "British Columbia", country: "Canada", lat: 0, lng: 0, startDate: "2027-03-07", endDate: "2027-03-10" },
  { slug: "cartilage-biology-and-pathology-cartilage-development-homeos", name: "Cartilage Biology and Pathology: Cartilage Development, Homeostasis, and Disease: Pathways to Repair and Regeneration", city: "Lucca", country: "Italy", lat: 0, lng: 0, startDate: "2027-03-07", endDate: "2027-03-12" },
  { slug: "ubiquitin-and-ubiquitin-like-modifiers-mechanisms-biology-an", name: "Ubiquitin and Ubiquitin-Like Modifiers: Mechanisms, Biology, and Therapeutics", city: "New York", country: "USA", lat: 0, lng: 0, startDate: "2027-03-15", endDate: "2027-03-19" },
  { slug: "integrative-mitochondrial-medicine", name: "Integrative Mitochondrial Medicine", city: "Alberta", country: "Canada", lat: 0, lng: 0, startDate: "2027-03-21", endDate: "2027-03-24" },
  { slug: "dna-replication-pathway-crosstalk-shaping-physiology-and-dis", name: "DNA Replication: Pathway Crosstalk Shaping Physiology and Disease", city: "London", country: "United Kingdom", lat: 0, lng: 0, startDate: "2027-04-05", endDate: "2027-04-08" },
  { slug: "neurodegeneration-from-mechanisms-to-precision-diagnosis-and", name: "Neurodegeneration: From Mechanisms to Precision Diagnosis and Therapies", city: "British Columbia", country: "Canada", lat: 0, lng: 0, startDate: "2027-04-11", endDate: "2027-04-14" },
  { slug: "healthy-aging-therapeutic-opportunities", name: "Healthy Aging & Therapeutic Opportunities", city: "Taipei", country: "Taiwan", lat: 0, lng: 0, startDate: "2027-04-12", endDate: "2027-04-15" },
  { slug: "epigenetics-in-health-and-disease", name: "Epigenetics in Health and Disease", city: "Alberta", country: "Canada", lat: 0, lng: 0, startDate: "2027-04-12", endDate: "2027-04-15" },
  { slug: "telomeres-telomerase", name: "Telomeres & Telomerase", city: "New York", country: "USA", lat: 0, lng: 0, startDate: "2027-05-04", endDate: "2027-05-08" },
  { slug: "lysosomal-diseases-understanding-lysosomes-to-enable-innovat", name: "Lysosomal Diseases: Understanding Lysosomes to Enable Innovative Therapies", city: "Vaud", country: "Switzerland", lat: 0, lng: 0, startDate: "2027-05-16", endDate: "2027-05-21" },
  { slug: "hyaluronan-conference-2027", name: "Hyaluronan Conference 2027", city: "Porto", country: "Portugal", lat: 0, lng: 0, startDate: "2027-05-23", endDate: "2027-05-27" },
  { slug: "epithelial-differentiation-and-keratinization-organizing-pri", name: "Epithelial Differentiation and Keratinization: Organizing Principles of Skin Differentiation, Form, and Function", city: "Barcelona", country: "Spain", lat: 0, lng: 0, startDate: "2027-06-06", endDate: "2027-06-11" },
  { slug: "mitochondrial-medicine-conference-2027", name: "Mitochondrial Medicine Conference 2027", city: "Pennsylvania", country: "USA", lat: 0, lng: 0, startDate: "2027-06-14", endDate: "2027-06-19" },
  { slug: "isscr-2027-annual-meeting", name: "ISSCR 2027 Annual Meeting", city: "California", country: "USA", lat: 0, lng: 0, startDate: "2027-06-15", endDate: "2027-06-18" },
  { slug: "chronobiology-temporal-mechanisms-for-global-health", name: "Chronobiology: Temporal Mechanisms for Global Health", city: "Maine", country: "USA", lat: 0, lng: 0, startDate: "2027-06-20", endDate: "2027-06-25" },
  { slug: "membrane-protein-folding-horizons-in-membrane-systems-bridgi", name: "Membrane Protein Folding: Horizons in Membrane Systems Bridging Dynamics, Precision Medicine, and Synthetic Biology", city: "Barcelona", country: "Spain", lat: 0, lng: 0, startDate: "2027-06-27", endDate: "2027-07-02" },
  { slug: "alzheimer-s-disease-translating-alzheimer-s-genetics-into-me", name: "Alzheimer's Disease: Translating Alzheimer’s Genetics into Mechanisms and Therapeutic Targets", city: "California", country: "USA", lat: 0, lng: 0, startDate: "2027-06-27", endDate: "2027-07-02" },
  { slug: "stress-proteins-in-growth-development-and-disease-protein-qu", name: "Stress Proteins in Growth, Development and Disease: Protein Quality Control at the Organismal Level", city: "Noordwijkerhout", country: "Netherlands", lat: 0, lng: 0, startDate: "2027-07-04", endDate: "2027-07-09" },
  { slug: "1st-uk-mitosis-meeting", name: "1st UK Mitosis Meeting", city: "Sheffield", country: "United Kingdom", lat: 0, lng: 0, startDate: "2027-07-06", endDate: "2027-07-07" },
  { slug: "collagen-collagen-biology-across-scales-to-identify-molecula", name: "Collagen: Collagen Biology Across Scales to Identify Molecular Mechanisms and Translational Applications", city: "New Hampshire", country: "USA", lat: 0, lng: 0, startDate: "2027-07-18", endDate: "2027-07-23" },
  { slug: "biology-of-aging-mechanisms-molecules-theory-and-therapeutic", name: "Biology of Aging: Mechanisms, Molecules, Theory, and Therapeutics", city: "Lucca", country: "Italy", lat: 0, lng: 0, startDate: "2027-07-25", endDate: "2027-07-30" },
  { slug: "barrier-function-of-mammalian-skin-the-skin-barrier-and-beyo", name: "Barrier Function of Mammalian Skin: The Skin Barrier and Beyond", city: "New Hampshire", country: "USA", lat: 0, lng: 0, startDate: "2027-08-15", endDate: "2027-08-20" },
  { slug: "lung-development-injury-and-repair-reprogramming-the-lung-in", name: "Lung Development, Injury and Repair: Reprogramming the Lung in Development, Disease and Repair-Regeneration", city: "New Hampshire", country: "USA", lat: 0, lng: 0, startDate: "2027-08-22", endDate: "2027-08-27" },
];
