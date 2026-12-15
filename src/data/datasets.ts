export type Dataset = {
  slug: string;
  name: string;
  modality: string;
  sampleSize: string;
  access: "Open" | "Controlled" | "Application" | "Mixed";
  focus: string;
  url?: string;
};

export const DATASETS: Dataset[] = [
  { slug: "gtex", name: "GTEx (Genotype-Tissue Expression)", modality: "Bulk RNA-seq, WGS", sampleSize: "~17,000 samples / 54 tissues / ~1,000 donors", access: "Controlled", focus: "Age-stratified tissue-specific gene expression", url: "https://gtexportal.org" },
  { slug: "ukbiobank", name: "UK Biobank", modality: "Multi-omics, imaging, clinical, EHR", sampleSize: "~500,000 participants (40–69 at baseline)", access: "Application", focus: "Large-scale aging cohort with deep phenotyping", url: "https://ukbiobank.ac.uk" },
  { slug: "tabula-muris-senis", name: "Tabula Muris Senis", modality: "Single-cell RNA-seq", sampleSize: "~500K cells across 23 tissues, 3-month to 30-month mice", access: "Open", focus: "Mouse aging atlas across tissues and ages", url: "https://tabula-muris-senis.sf.czbiohub.org" },
  { slug: "dog-aging-project", name: "Dog Aging Project", modality: "Surveys, biosamples, geroscience data", sampleSize: "~45,000 enrolled companion dogs", access: "Mixed", focus: "Companion dogs as a model for human aging; TRIAD rapamycin trial", url: "https://dogagingproject.org" },
  { slug: "itp", name: "NIA Interventions Testing Program (ITP)", modality: "Mouse lifespan + pathology", sampleSize: "Thousands of mice across 3 sites; 50+ interventions tested", access: "Mixed", focus: "Rigorous mouse lifespan testing of candidate interventions", url: "https://www.nia.nih.gov/research/dab/interventions-testing-program-itp" },
  { slug: "blsa", name: "BLSA (Baltimore Longitudinal Study of Aging)", modality: "Clinical, imaging, biosamples", sampleSize: "~3,200 across 60+ years", access: "Application", focus: "Longest-running US longitudinal aging study (NIA)", url: "https://www.blsa.nih.gov" },
  { slug: "framingham", name: "Framingham Heart Study", modality: "Clinical, genetic, metabolomic", sampleSize: "~15,000 across 3 generations, 75+ years", access: "Application", focus: "Cardiovascular and aging phenotypes across generations", url: "https://www.framinghamheartstudy.org" },
  { slug: "inchianti", name: "InCHIANTI", modality: "Clinical, proteomic, metabolomic", sampleSize: "~1,500 older adults in Tuscany", access: "Application", focus: "Age-related mobility and biological aging markers", url: "https://inchiantistudy.net" },
  { slug: "rotterdam-study", name: "Rotterdam Study", modality: "Clinical, imaging, genetic", sampleSize: "~15,000 adults 45+", access: "Application", focus: "Chronic age-related disease determinants in a Dutch population", url: "https://www.erasmus-epidemiology.nl/rotterdamstudy" },
  { slug: "hrs", name: "HRS (Health and Retirement Study)", modality: "Survey, biomarker, genetic, DNAm", sampleSize: "~20,000 Americans 50+", access: "Application", focus: "Biological aging + social/economic determinants; includes DNAm assays", url: "https://hrs.isr.umich.edu" },
  { slug: "longevity-consortium", name: "Longevity Consortium (NIA)", modality: "GWAS, DNAm, biomarkers", sampleSize: "Centenarian cohorts, multiple sites", access: "Application", focus: "Genetic and epigenetic signatures of exceptional longevity", url: "https://www.longevityconsortium.org" },
  { slug: "ldar", name: "Longevity Genes Project (Ashkenazi Centenarians)", modality: "GWAS, exome, clinical", sampleSize: "~600 centenarians + offspring", access: "Controlled", focus: "Ashkenazi Jewish centenarian genetics", url: "https://www.einsteinmed.edu/centers/aging" },
  { slug: "clockbase", name: "ClockBase", modality: "DNAm aging clock meta-database", sampleSize: "~200,000 samples across 100+ datasets", access: "Open", focus: "Unified biological-age estimates across public DNAm studies", url: "https://clockbase.org" },
  { slug: "aging-fly-cell-atlas", name: "Aging Fly Cell Atlas", modality: "Single-cell RNA-seq (Drosophila)", sampleSize: "~860K cells / 17 ages", access: "Open", focus: "Cell-type-resolved aging in fruit flies", url: "https://hongjielilab.org/afca" },
  { slug: "ageguess", name: "AgeGuess / Perceived Age Studies", modality: "Facial images + chronological age", sampleSize: "~70K annotations", access: "Open", focus: "Perceived vs chronological age as aging marker", url: "https://ageguess.org" },
];
