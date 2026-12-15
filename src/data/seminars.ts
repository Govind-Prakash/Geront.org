export type SeminarSeries = {
  slug: string;
  name: string;
  host: string;
  cadence: string;
  format: "In-person" | "Virtual" | "Hybrid";
  topics: string;
  url?: string;
};

export const SEMINARS: SeminarSeries[] = [
  { slug: "buck-weekly", name: "Buck Institute Weekly Seminar Series", host: "Buck Institute", cadence: "Weekly during academic year", format: "Hybrid", topics: "Broad biology of aging, senescence, interventions", url: "https://www.buckinstitute.org" },
  { slug: "harvard-glenn", name: "Harvard Paul F. Glenn Center Seminars", host: "Harvard Medical School", cadence: "Weekly", format: "Hybrid", topics: "Sirtuins, NAD+, interventions, aging biology", url: "https://www.hms.harvard.edu" },
  { slug: "max-planck-colloquium", name: "Max Planck Biology of Ageing Colloquium", host: "Max Planck Institute for Biology of Ageing, Cologne", cadence: "Weekly", format: "Hybrid", topics: "Fundamental mechanisms of aging across species", url: "https://www.age.mpg.de" },
  { slug: "usc-longevity", name: "USC Leonard Davis Longevity Talks", host: "USC Leonard Davis School of Gerontology", cadence: "Bi-weekly", format: "Hybrid", topics: "Interventions, geroscience, aging policy", url: "https://gero.usc.edu" },
  { slug: "crick-ageing", name: "Francis Crick Ageing Network Seminars", host: "Francis Crick Institute", cadence: "Monthly", format: "Hybrid", topics: "UK aging biology network", url: "https://www.crick.ac.uk" },
  { slug: "ucl-healthy-ageing", name: "UCL Healthy Ageing Seminar Series", host: "UCL Institute of Healthy Ageing", cadence: "Weekly during term", format: "Hybrid", topics: "Model organism aging, Partridge network", url: "https://www.ucl.ac.uk/biosciences/institute-healthy-ageing" },
  { slug: "ardd-monthly", name: "ARDD Monthly Lectures", host: "Aging Research & Drug Discovery community", cadence: "Monthly", format: "Virtual", topics: "Pharmaceutical and translational aging research", url: "https://agingpharma.org" },
  { slug: "nathan-shock-pilot", name: "Nathan Shock Center Virtual Seminars", host: "NIA Nathan Shock Centers consortium", cadence: "Rotating monthly", format: "Virtual", topics: "Cross-site basic biology of aging work", url: "https://www.nia.nih.gov/research/dab/nathan-shock-centers-excellence-basic-biology-aging" },
  { slug: "einstein-aging", name: "Einstein Institute for Aging Research Seminars", host: "Albert Einstein College of Medicine", cadence: "Weekly", format: "Hybrid", topics: "Centenarians, autophagy, somatic mutation, geroscience translation", url: "https://www.einsteinmed.edu/centers/aging" },
  { slug: "mayo-kogod", name: "Mayo Kogod Center on Aging Seminars", host: "Mayo Clinic", cadence: "Weekly", format: "Hybrid", topics: "Senescence, senolytics, clinical translation", url: "https://www.mayo.edu/research/centers-programs/robert-arlene-kogod-center-aging" },
];
