export type Lab = {
  slug: string;
  name: string;
  pi: string;
  institute: string;
  country: string;
  focus: string;
  models: string[];
};

export const LABS: Lab[] = [
  { slug: "horvath-altos", name: "Horvath Group", pi: "Steve Horvath", institute: "Altos Labs", country: "USA / UK", focus: "Epigenetic clocks across species; rejuvenation biomarkers", models: ["Human", "Multi-species"] },
  { slug: "sinclair-lab", name: "Sinclair Lab (Paul F. Glenn Center, Harvard)", pi: "David Sinclair", institute: "Harvard Medical School", country: "USA", focus: "Sirtuins, NAD+, information theory of aging, partial reprogramming", models: ["Mouse", "Human cells"] },
  { slug: "campisi-buck", name: "Campisi Lab", pi: "Judith Campisi", institute: "Buck Institute", country: "USA", focus: "Cellular senescence and SASP biology", models: ["Cell culture", "Mouse"] },
  { slug: "kirkland-mayo", name: "Kirkland Lab", pi: "James Kirkland", institute: "Mayo Clinic Kogod Center", country: "USA", focus: "Senolytics, senomorphics, cellular senescence translation", models: ["Mouse", "Human clinical"] },
  { slug: "blasco-cnio", name: "Telomeres and Telomerase Group", pi: "María Blasco", institute: "CNIO Madrid", country: "Spain", focus: "Telomere biology, telomerase gene therapy for aging and disease", models: ["Mouse"] },
  { slug: "gorbunova-seluanov", name: "Gorbunova & Seluanov Lab", pi: "Vera Gorbunova / Andrei Seluanov", institute: "University of Rochester", country: "USA", focus: "Comparative biology of aging; naked mole rat; DNA repair", models: ["Naked mole rat", "Multi-species"] },
  { slug: "partridge-ucl", name: "Partridge Lab", pi: "Linda Partridge", institute: "UCL Institute of Healthy Ageing", country: "UK", focus: "Nutrient sensing and lifespan in Drosophila and mouse", models: ["Fly", "Mouse"] },
  { slug: "kaeberlein-dog", name: "Kaeberlein Lab / Dog Aging Project", pi: "Matt Kaeberlein", institute: "Optispan / UW-affiliated", country: "USA", focus: "Rapamycin biology; companion-dog aging intervention", models: ["Yeast", "Mouse", "Dog"] },
  { slug: "brunet-killifish", name: "Brunet Lab", pi: "Anne Brunet", institute: "Stanford University", country: "USA", focus: "Killifish and neural stem cell aging; FOXO/IGF signaling", models: ["Killifish", "Mouse"] },
  { slug: "wyss-coray-plasma", name: "Wyss-Coray Lab", pi: "Tony Wyss-Coray", institute: "Stanford University", country: "USA", focus: "Blood and brain aging, young-plasma rejuvenation, organ clocks", models: ["Mouse", "Human plasma"] },
  { slug: "vijg-mutations", name: "Vijg Lab", pi: "Jan Vijg", institute: "Albert Einstein College of Medicine", country: "USA", focus: "Somatic mutation burden with age in single cells", models: ["Human", "Mouse"] },
  { slug: "madeo-graz", name: "Madeo Lab", pi: "Frank Madeo", institute: "University of Graz", country: "Austria", focus: "Autophagy, spermidine, yeast chronological lifespan", models: ["Yeast", "Mouse", "Human"] },
  { slug: "cuervo-einstein", name: "Cuervo Lab", pi: "Ana Maria Cuervo", institute: "Albert Einstein COM", country: "USA", focus: "Chaperone-mediated autophagy in aging and disease", models: ["Mouse", "Cell culture"] },
  { slug: "rando-ucla", name: "Rando Lab", pi: "Thomas Rando", institute: "UCLA Broad Stem Cell Center", country: "USA", focus: "Muscle stem cell aging; heterochronic parabiosis", models: ["Mouse"] },
  { slug: "wagers-harvard", name: "Wagers Lab", pi: "Amy Wagers", institute: "Harvard Stem Cell Institute", country: "USA", focus: "Blood and muscle stem cell aging; circulating factors", models: ["Mouse"] },
  { slug: "franceschi-bologna", name: "Franceschi Group", pi: "Claudio Franceschi", institute: "University of Bologna", country: "Italy", focus: "Inflammaging; centenarian immunology and omics", models: ["Human"] },
  { slug: "kennedy-nus", name: "Kennedy Lab", pi: "Brian Kennedy", institute: "NUS Centre for Healthy Longevity", country: "Singapore", focus: "Translating geroscience to humans; intervention pipelines", models: ["Mouse", "Human"] },
  { slug: "verdin-buck", name: "Verdin Lab", pi: "Eric Verdin", institute: "Buck Institute", country: "USA", focus: "NAD+, sirtuins, mitochondrial biology of aging", models: ["Mouse", "Human"] },
  { slug: "hetzer-ista", name: "Hetzer Lab", pi: "Martin Hetzer", institute: "ISTA Austria", country: "Austria", focus: "Long-lived proteins, nuclear pore complex aging", models: ["Mouse", "Cell culture"] },
  { slug: "li-afca", name: "Li Lab (Aging Fly Cell Atlas)", pi: "Hongjie Li", institute: "Baylor College of Medicine", country: "USA", focus: "Single-cell aging atlases across species", models: ["Drosophila", "Mouse"] },
];
