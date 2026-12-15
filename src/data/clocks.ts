export type Clock = {
  slug: string;
  name: string;
  year: number;
  authors: string;
  modality: "DNA methylation" | "Proteomic" | "Transcriptomic" | "Metabolomic" | "Inflammatory" | "Composite";
  tissue: string;
  nFeatures: number | string;
  purpose: string;
  reference: string;
};

export const CLOCKS: Clock[] = [
  { slug: "horvath-2013", name: "Horvath Multi-Tissue Clock", year: 2013, authors: "Horvath", modality: "DNA methylation", tissue: "Pan-tissue", nFeatures: 353, purpose: "Chronological age prediction across 51 tissue types", reference: "Genome Biol. 2013;14:R115" },
  { slug: "hannum-2013", name: "Hannum Clock", year: 2013, authors: "Hannum et al.", modality: "DNA methylation", tissue: "Whole blood", nFeatures: 71, purpose: "Blood-based chronological age estimation", reference: "Mol Cell. 2013;49:359" },
  { slug: "phenoage-2018", name: "PhenoAge", year: 2018, authors: "Levine et al.", modality: "DNA methylation", tissue: "Blood", nFeatures: 513, purpose: "Trained on clinical biomarkers of phenotypic age; mortality risk", reference: "Aging. 2018;10:573" },
  { slug: "grimage-2019", name: "GrimAge", year: 2019, authors: "Lu et al.", modality: "DNA methylation", tissue: "Blood", nFeatures: 1030, purpose: "Mortality-predictive composite of DNAm surrogates of plasma proteins + smoking", reference: "Aging. 2019;11:303" },
  { slug: "grimage2-2022", name: "GrimAge V2", year: 2022, authors: "Lu et al.", modality: "DNA methylation", tissue: "Blood", nFeatures: "Revised", purpose: "Improved mortality prediction and intervention sensitivity vs GrimAge V1", reference: "Aging. 2022;14:9484" },
  { slug: "dunedinpoam-2020", name: "DunedinPoAm38", year: 2020, authors: "Belsky et al.", modality: "DNA methylation", tissue: "Blood", nFeatures: 46, purpose: "Pace of biological aging from longitudinal Dunedin Study data", reference: "eLife. 2020;9:e54870" },
  { slug: "dunedinpace-2022", name: "DunedinPACE", year: 2022, authors: "Belsky et al.", modality: "DNA methylation", tissue: "Blood", nFeatures: 173, purpose: "Reliability-improved pace of aging estimator, widely used in trials", reference: "eLife. 2022;11:e73420" },
  { slug: "skin-blood-clock-2018", name: "Skin & Blood Clock", year: 2018, authors: "Horvath et al.", modality: "DNA methylation", tissue: "Skin and blood", nFeatures: 391, purpose: "Fibroblast and keratinocyte age; reprogramming validation", reference: "Aging. 2018;10:1758" },
  { slug: "epitoc-2016", name: "epiTOC", year: 2016, authors: "Yang et al.", modality: "DNA methylation", tissue: "Blood / tissues", nFeatures: 385, purpose: "Mitotic clock based on polycomb target CpGs; cancer risk", reference: "Genome Biol. 2016;17:205" },
  { slug: "omicmage-2023", name: "OMICmAge", year: 2023, authors: "Chen et al.", modality: "Composite", tissue: "Blood", nFeatures: "Multi-omics", purpose: "Integrated epigenetic + proteomic + metabolomic biomarker clock", reference: "Aging Cell. 2023" },
  { slug: "iage-2021", name: "iAge (Inflammatory Age)", year: 2021, authors: "Sayed et al.", modality: "Inflammatory", tissue: "Plasma proteins", nFeatures: "~50 cytokines", purpose: "Chronic inflammation metric predicting multimorbidity and frailty", reference: "Nat Aging. 2021;1:598" },
  { slug: "proteomic-aging-lehallier-2019", name: "Plasma Proteomic Age (Lehallier)", year: 2019, authors: "Lehallier et al.", modality: "Proteomic", tissue: "Plasma", nFeatures: 373, purpose: "Undulating proteomic waves of human aging (SomaScan)", reference: "Nat Med. 2019;25:1843" },
  { slug: "proteomic-moqri-2024", name: "Organ-Specific Proteomic Clocks", year: 2024, authors: "Moqri et al. / Wyss-Coray", modality: "Proteomic", tissue: "Plasma", nFeatures: "Multi-organ", purpose: "Biological age estimates per organ (brain, heart, kidney, liver, ...)", reference: "Nature. 2023;624:164" },
  { slug: "metabolomic-hertel-2016", name: "Metabolomic Age (MetaboAge)", year: 2016, authors: "Hertel et al.", modality: "Metabolomic", tissue: "Serum", nFeatures: "NMR panel", purpose: "Metabolite-derived biological age", reference: "J Proteome Res. 2016;15:400" },
  { slug: "pcphenoage-2022", name: "PC-PhenoAge / PC-GrimAge", year: 2022, authors: "Higgins-Chen et al.", modality: "DNA methylation", tissue: "Blood", nFeatures: "Principal components", purpose: "Technical-noise-reduced versions of PhenoAge / GrimAge for intervention trials", reference: "Nat Aging. 2022;2:644" },
  { slug: "camillos-2024", name: "scRNA Single-Cell Clocks", year: 2024, authors: "Multiple labs (Shift Bioscience et al.)", modality: "Transcriptomic", tissue: "Multiple", nFeatures: "scRNA-seq", purpose: "Cell-type-resolved aging clocks for rejuvenation screening", reference: "Various 2023–2024" },
];
