export type Trial = {
  slug: string;
  name: string;
  nctId?: string;
  intervention: string;
  phase: "Observational" | "I" | "I/II" | "II" | "II/III" | "III" | "IV";
  status: "Recruiting" | "Active" | "Planned" | "Completed" | "Enrolling by invitation";
  sponsor: string;
  outcome: string;
};

export const TRIALS: Trial[] = [
  { slug: "tame", name: "TAME — Targeting Aging with Metformin", nctId: "N/A (planned)", intervention: "Metformin", phase: "III", status: "Planned", sponsor: "AFAR / Nir Barzilai", outcome: "Composite of age-related morbidity and mortality in older adults" },
  { slug: "pearl", name: "PEARL — Participatory Evaluation of Aging with Rapamycin for Longevity", nctId: "NCT04488601", intervention: "Rapamycin (weekly)", phase: "II/III", status: "Completed", sponsor: "AgelessRx / Kaeberlein-adjacent", outcome: "Lean muscle mass, body composition, safety in healthy adults 50–85" },
  { slug: "miles", name: "MILES — Metformin in Longevity Study", nctId: "NCT02432287", intervention: "Metformin", phase: "I/II", status: "Completed", sponsor: "Einstein / Nir Barzilai", outcome: "Transcriptomic changes in muscle and adipose; insulin sensitivity" },
  { slug: "ubx1325", name: "UBX1325 (Foselutoclax) — DME & AMD", nctId: "NCT04857996", intervention: "UBX1325 (Bcl-xL senolytic, intravitreal)", phase: "II", status: "Active", sponsor: "UNITY Biotechnology", outcome: "Visual acuity in diabetic macular edema and neovascular AMD" },
  { slug: "fisetin-mayo", name: "Fisetin in Frailty / COVID-19 Elderly", nctId: "NCT03675724", intervention: "Fisetin (oral senolytic)", phase: "II", status: "Active", sponsor: "Mayo Clinic / Kirkland", outcome: "Frailty markers, inflammation, cellular senescence markers" },
  { slug: "dasatinib-quercetin", name: "Dasatinib + Quercetin in Idiopathic Pulmonary Fibrosis", nctId: "NCT02874989", intervention: "Dasatinib + Quercetin (senolytic combination)", phase: "I", status: "Completed", sponsor: "Mayo Clinic", outcome: "Safety and physical function in IPF patients" },
  { slug: "nmn-pennington", name: "NMN for Metabolic Health and Insulin Sensitivity", nctId: "NCT03151239", intervention: "Nicotinamide mononucleotide", phase: "II", status: "Completed", sponsor: "Pennington / Imai / Klein", outcome: "Insulin sensitivity, muscle NAD+ levels in prediabetic women" },
  { slug: "nr-queensland", name: "Nicotinamide Riboside — ChromaDex MIB-626", nctId: "Multiple", intervention: "Nicotinamide riboside / MIB-626", phase: "I/II", status: "Active", sponsor: "Multiple (ChromaDex, Metro International Biotech)", outcome: "NAD+ metabolism, physical performance, inflammation" },
  { slug: "rapamycin-dog-aging", name: "TRIAD — Test of Rapamycin in Aging Dogs", nctId: "N/A", intervention: "Rapamycin", phase: "II", status: "Active", sponsor: "Dog Aging Project / Matt Kaeberlein / Daniel Promislow", outcome: "Lifespan and healthspan in companion dogs" },
  { slug: "akg-rejuvant", name: "Alpha-Ketoglutarate — Rejuvant", nctId: "Observational cohort", intervention: "Calcium α-ketoglutarate (Rejuvant)", phase: "Observational", status: "Active", sponsor: "Ponce de Leon Health / Shelly-Ann Love et al.", outcome: "Biological age (DNAm clocks) in self-selected users" },
  { slug: "glp1-healthspan", name: "GLP-1 Agonists — Aging Endpoints (post-hoc)", nctId: "Multiple (SELECT, STEP-HFpEF)", intervention: "Semaglutide / Tirzepatide", phase: "III", status: "Completed", sponsor: "Novo Nordisk, Lilly", outcome: "Secondary analyses of cardiovascular and kidney aging endpoints" },
  { slug: "17a-estradiol-itp", name: "17α-Estradiol — Human Translation", nctId: "Pilot", intervention: "17α-estradiol (non-feminizing)", phase: "I/II", status: "Planned", sponsor: "Jackson Lab ITP translation groups", outcome: "Lifespan-extended in male mice (ITP); human safety/PD being studied" },
  { slug: "sglt2-aging", name: "SGLT2 Inhibitors — Non-Diabetic Aging", nctId: "Multiple", intervention: "Empagliflozin / Canagliflozin", phase: "II/III", status: "Active", sponsor: "Academic / BI / J&J", outcome: "Kidney, cardiovascular, and hepatic aging endpoints in non-diabetic cohorts" },
  { slug: "bioage-bge-117", name: "BioAge BGE-117 (HIF-PH inhibitor)", nctId: "Multiple", intervention: "BGE-117", phase: "II", status: "Active", sponsor: "BioAge Labs", outcome: "Muscle function and inflammatory markers in older adults" },
  { slug: "spermidine-ipt", name: "Spermidine for Cognitive Decline / Healthy Aging", nctId: "NCT03843359", intervention: "Spermidine-rich plant extract", phase: "II", status: "Completed", sponsor: "Charité Berlin / Madeo-adjacent", outcome: "Memory performance in older adults with subjective cognitive decline" },
];
