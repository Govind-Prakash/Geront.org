export type Researcher = {
  slug: string;
  name: string;
  country: string;
  focus: string;
  model: string;
  orcid?: string;
  openAlexId?: string;
  affiliation?: string;
  pubCount?: number;
  citedBy?: number;
};

// Source: curated list from https://geront.org/biogerontologists/
// Enriched: ORCID, affiliation, publication count, and citations auto-fetched from
// OpenAlex (https://openalex.org). Low-confidence matches (pubCount < 10)
// are skipped so wrong-person fields don't leak in.
export const RESEARCHERS: Researcher[] = [
  // Argentina
  { slug: "eduardo-m-castano", name: "Eduardo M. Castaño", country: "Argentina", focus: "Alzheimer", model: "Drosophila" },
  // Australia
  { slug: "matt-piper", name: "Matt Piper", country: "Australia", focus: "Nutrition and lifespan", model: "Drosophila" },
  // Austria
  { slug: "jerome-mertens", name: "Jerome Mertens", country: "Austria", focus: "iPSCs & age-related diseases", model: "Cell culture" },
  { slug: "regina-grillari", name: "Regina Grillari", country: "Austria", focus: "Senescence", model: "C. elegans, human cells" },
  // Belgium
  // Brazil
  // Canada
  { slug: "seigfried-hekimi", name: "Seigfried Hekimi", country: "Canada", focus: "Mitochondria / aging", model: "C. elegans" },
  // Chile
  { slug: "christian-gonzalez-billault", name: "Christian González-Billault", country: "Chile", focus: "Cytoskeleton and brain changes", model: "Mice, cell culture", orcid: "0000-0003-0335-1482", openAlexId: "A5046496720", affiliation: "Universidad de Santiago de Chile", pubCount: 166, citedBy: 8282 },
  // China
  { slug: "meng-qiu-dong", name: "Meng-Qiu Dong", country: "China", focus: "Aging research", model: "C. elegans" },
  { slug: "shi-qing-cai", name: "Shi-Qing Cai", country: "China", focus: "Neuronal aging", model: "C. elegans" },
  // Czech Republic
  // Denmark
  // Finland
  { slug: "juha-saarikkangas", name: "Juha Saarikkangas", country: "Finland", focus: "Phenotypic heterogeneity during aging", model: "Yeast, human cells" },
  // France
  // Germany
  { slug: "david-vilchez", name: "David Vilchez", country: "Germany", focus: "Stem cells, proteostasis", model: "Stem cells" },
  // Greece
  // Hong Kong
  // Hungary
  // India
  // Israel
  { slug: "anat-ben-zvi", name: "Anat Ben-Zvi", country: "Israel", focus: "Proteostasis and aging", model: "C. elegans" },
  // Italy
  // Japan
  // Mexico
  // Netherlands
  { slug: "eugene-berezikov", name: "Eugene Berezikov", country: "Netherlands", focus: "Regeneration", model: "M. lignano" },
  { slug: "cor-calkhoven", name: "Cor Calkhoven", country: "Netherlands", focus: "Epigenetics & aging", model: "Mice" },
  // Norway
  // Portugal
  // Romania
  { slug: "tacutu-robi", name: "Tacutu Robi", country: "Romania", focus: "Artificial intelligence", model: "Bioinformatics" },
  // Russia
  // Singapore
  { slug: "shih-yin-tsai", name: "Shih-Yin Tsai", country: "Singapore", focus: "mTOR and muscle aging", model: "Mice" },
  // South Korea
  { slug: "june-m-kwak", name: "June M. Kwak", country: "South Korea", focus: "Plant senescence", model: "Arabidopsis thaliana", orcid: "0000-0001-6948-5155", openAlexId: "A5083518122", affiliation: "Daegu Gyeongbuk Institute of Science and Technology", pubCount: 88, citedBy: 15127 },
  // Spain
  // Sweden
  { slug: "nils-goran-larsson", name: "Nils-Göran Larsson", country: "Sweden", focus: "Mitochondria & aging", model: "Various" },
  // Switzerland
  { slug: "anna-jazwinska-muller", name: "Anna Jazwinska Muller", country: "Switzerland", focus: "Regeneration", model: "Zebrafish" },
  // Taiwan
  // UK
  { slug: "dan-lambert", name: "Dan Lambert", country: "UK", focus: "Fibroblast ageing", model: "Cell culture" },
  { slug: "aziz-aboobaker", name: "Aziz Aboobaker", country: "UK", focus: "Regeneration", model: "Planarians", orcid: "0000-0003-4902-5797", openAlexId: "A5035281303", affiliation: "University of Oxford", pubCount: 113, citedBy: 4302 },
  { slug: "sian-henson", name: "Sian Henson", country: "UK", focus: "Immune aging", model: "Humans, cell culture" },
  { slug: "adam-sharples", name: "Adam Sharples", country: "UK", focus: "Skeletal muscle aging & epigenetics", model: "Humans, mice, rats" },
  { slug: "deborah-dunn-walters", name: "Deborah Dunn-Walters", country: "UK", focus: "Immune ageing", model: "Humans, cell culture" },
  // USA
  { slug: "celine-riera", name: "Celine Riera", country: "USA", focus: "Metabolic diseases", model: "Mice" },
  { slug: "ana-maria-cuervo", name: "Ana Maria Cuervo", country: "USA", focus: "Autophagy", model: "Various", orcid: "0000-0002-0771-700X", openAlexId: "A5063410689", affiliation: "Albert Einstein College of Medicine", pubCount: 407, citedBy: 98492 },
  { slug: "jessica-bernard", name: "Jessica A. Bernard", country: "USA", focus: "Motor and cognitive changes", model: "Humans", orcid: "0000-0001-7697-3675", openAlexId: "A5018238510", affiliation: "Texas A&M University", pubCount: 138, citedBy: 7173 },
  { slug: "mike-lustgarten", name: "Mike Lustgarten", country: "USA", focus: "Microbiome, muscle function", model: "Mice, humans" },
  { slug: "luis-de-lecea", name: "Luis de Lecea", country: "USA", focus: "Sleep circuits during aging", model: "Mice", orcid: "0000-0002-8921-5942", openAlexId: "A5055709520", affiliation: "Stanford Medicine", pubCount: 384, citedBy: 35411 },
  { slug: "john-h-morrison", name: "John H. Morrison", country: "USA", focus: "Aging & cognitive performance", model: "Rhesus monkey", orcid: "0000-0002-8292-0964", openAlexId: "A5045886993", affiliation: "University of California, Davis", pubCount: 362, citedBy: 44830 },
  { slug: "stuart-kim", name: "Stuart Kim", country: "USA", focus: "Genetics of aging", model: "C. elegans, humans, mice", orcid: "0000-0001-8887-5095", openAlexId: "A5037896009", affiliation: "Stanford Medicine", pubCount: 173, citedBy: 23660 },
  { slug: "emmanuelle-passegue", name: "Emmanuelle Passegué", country: "USA", focus: "Autophagy, metabolism, inflammation", model: "Mice, stem cells", orcid: "0000-0002-3516-297X", openAlexId: "A5016128169", affiliation: "Columbia University Irving Medical Center", pubCount: 186, citedBy: 24991 },
  { slug: "maulik-patel", name: "Maulik Patel", country: "USA", focus: "Mitochondrial DNA", model: "Drosophila, C. elegans", orcid: "0000-0003-3749-0122", openAlexId: "A5039668456", affiliation: "AbbVie (United States)", pubCount: 788, citedBy: 2641 },
  { slug: "scott-pletcher", name: "Scott Pletcher", country: "USA", focus: "Diet and aging / neurosensory function", model: "Drosophila", orcid: "0000-0002-4812-3785", openAlexId: "A5082554084", affiliation: "University of Michigan", pubCount: 140, citedBy: 14435 },
  { slug: "caleb-finch", name: "Caleb Finch", country: "USA", focus: "Human aging, inflammation focus", model: "Mice", orcid: "0000-0002-7617-3958", openAlexId: "A5058186185", affiliation: "University of Southern California", pubCount: 676, citedBy: 51061 },
  { slug: "hassy-cohen", name: "Hassy Cohen", country: "USA", focus: "Mitochondrial function with aging", model: "Cell culture, mice, C. elegans" },
  { slug: "sean-curran", name: "Sean Curran", country: "USA", focus: "Genetics of aging", model: "C. elegans", orcid: "0000-0001-7791-6453", openAlexId: "A5030553063", affiliation: "University of Southern California", pubCount: 106, citedBy: 3557 },
  { slug: "alexander-soukas", name: "Alexander Soukas", country: "USA", focus: "Metabolism & aging", model: "Cell culture, mice, C. elegans", orcid: "0000-0002-9100-2436", openAlexId: "A5002538089", affiliation: "Broad Institute", pubCount: 71, citedBy: 10832 },
  { slug: "kelvin-davies", name: "Kelvin Davies", country: "USA", focus: "Oxidative stress & aging", model: "Drosophila, mice", orcid: "0000-0001-7790-3003", openAlexId: "A5035047534", affiliation: "University of Southern California", pubCount: 378, citedBy: 56508 },
  { slug: "christian-pike", name: "Christian Pike", country: "USA", focus: "Sex hormones / metabolism in AD", model: "Cell culture, mice", orcid: "0000-0003-4577-7668", openAlexId: "A5007207994", affiliation: "University of Southern California", pubCount: 166, citedBy: 18491 },
  { slug: "tony-wyss-coray", name: "Tony Wyss-Coray", country: "USA", focus: "Brain aging", model: "Cell culture, mice", orcid: "0000-0001-5893-0831", openAlexId: "A5027893468", affiliation: "VA Palo Alto Health Care System", pubCount: 465, citedBy: 72627 },
  { slug: "daniel-trott", name: "Daniel Trott", country: "USA", focus: "Aging immune system", model: "Cell culture, animal models", orcid: "0000-0003-4872-4422", openAlexId: "A5083118197", affiliation: "The University of Texas at Arlington", pubCount: 81, citedBy: 2290 },
  { slug: "james-traniello", name: "James Traniello", country: "USA", focus: "Sociobiology, neurobiology", model: "Ants", orcid: "0000-0002-5315-6987", openAlexId: "A5000012188", affiliation: "Boston University", pubCount: 222, citedBy: 10379 },
  { slug: "erzsebet-kokovay", name: "Erzsebet Kokovay", country: "USA", focus: "Neural stem cell niche aging", model: "Mice", openAlexId: "A5052708426", affiliation: "The University of Texas at San Antonio Health Science Center", pubCount: 37, citedBy: 3345 },
  { slug: "craig-atwood", name: "Craig S. Atwood", country: "USA", focus: "Hormonal regulation of aging", model: "Various", orcid: "0000-0001-5040-1679", openAlexId: "A5067709976", affiliation: "University of Wisconsin–Madison", pubCount: 230, citedBy: 31010 },
  { slug: "steven-n-austad", name: "Steven N. Austad", country: "USA", focus: "Aging research", model: "Clams, hydra, mice", orcid: "0000-0003-4798-8442", openAlexId: "A5036998014", affiliation: "University of Alabama at Birmingham", pubCount: 298, citedBy: 18501 },
  { slug: "andrzej-bartke", name: "Andrzej Bartke", country: "USA", focus: "Growth hormone & aging", model: "Mice", orcid: "0000-0002-2569-557X", openAlexId: "A5018886262", affiliation: "SIU Medicine", pubCount: 786, citedBy: 36691 },
  { slug: "elizabeth-blackburn", name: "Elizabeth Blackburn", country: "USA", focus: "Telomeres", model: "Yeast, cell culture, humans" },
  { slug: "marian-walhout", name: "Marian Walhout", country: "USA", focus: "Regulation of metabolic networks", model: "C. elegans, bioinformatics" },
  { slug: "john-tower", name: "John Tower", country: "USA", focus: "Gene expression and biomarkers", model: "Drosophila" },
  { slug: "holly-van-remmen", name: "Holly Van Remmen", country: "USA", focus: "Muscle loss with aging & mitochondria", model: "Mice" },
  { slug: "douglas-c-wallace", name: "Douglas C. Wallace", country: "USA", focus: "Mitochondrial function & aging", model: "Drosophila" },
  { slug: "eugenia-wang", name: "Eugenia Wang", country: "USA", focus: "microRNA & aging / age-related diseases", model: "Cell culture, mice" },
  { slug: "christi-a-walter", name: "Christi A. Walter", country: "USA", focus: "DNA repair, cancer and aging", model: "Mice, humans" },
  { slug: "richard-weindruch", name: "Richard Weindruch", country: "USA", focus: "Caloric restriction", model: "Nonhuman primates" },
  { slug: "stephen-l-welle", name: "Stephen L. Welle", country: "USA", focus: "Muscle metabolism & aging", model: "Various" },
  { slug: "heidi-tissenbaum", name: "Heidi Tissenbaum", country: "USA", focus: "Genetics of aging", model: "C. elegans" },
  { slug: "stephen-r-spindler", name: "Stephen R. Spindler", country: "USA", focus: "Diet, health and longevity", model: "Mice" },
  { slug: "jerry-shay", name: "Jerry Shay", country: "USA", focus: "Senescence, telomeres", model: "Cell culture, humans" },
  { slug: "catherine-a-wolkow", name: "Catherine A. Wolkow", country: "USA", focus: "Genetics of aging", model: "C. elegans" },
  { slug: "arjumand-ghazi", name: "Arjumand Ghazi", country: "USA", focus: "Genetics & metabolism of aging", model: "C. elegans" },
  { slug: "amy-k-walker", name: "Amy K Walker", country: "USA", focus: "Metabolism & aging", model: "C. elegans" },
  { slug: "michael-shapira", name: "Michael Shapira", country: "USA", focus: "Host-microbe interactions", model: "C. elegans" },
  { slug: "cole-haynes", name: "Cole Haynes", country: "USA", focus: "Mitochondrial UPR and aging", model: "C. elegans, cell culture" },
  { slug: "dennis-kim", name: "Dennis Kim", country: "USA", focus: "Host-microbe interactions", model: "C. elegans" },
  { slug: "frank-slack", name: "Frank Slack", country: "USA", focus: "Small RNAs and aging / cancer", model: "C. elegans, cell culture" },
  { slug: "lin-chao", name: "Lin Chao", country: "USA", focus: "Microbial aging", model: "Bacteria" },
  { slug: "sylvia-lee", name: "Sylvia Lee", country: "USA", focus: "Genetics of aging", model: "C. elegans" },
  { slug: "fabio-demontis", name: "Fabio Demontis", country: "USA", focus: "Proteostasis, muscle aging", model: "Mice" },
  { slug: "diana-jurk", name: "Diana Jurk", country: "USA", focus: "Senescence during brain aging", model: "Mice" },
  { slug: "joao-passos", name: "João Passos", country: "USA", focus: "Mitochondria, telomeres & aging", model: "Mice, cell culture" },
  { slug: "scott-mcisaac", name: "Scott McIsaac", country: "USA", focus: "Genomics networks and aging", model: "Yeast" },
  { slug: "martin-picard", name: "Martin Picard", country: "USA", focus: "Mitochondrial signaling and stress", model: "Humans, cells" },
  { slug: "charles-brenner", name: "Charles Brenner", country: "USA", focus: "NAD+ metabolism", model: "Yeast, mice, humans" },
  { slug: "marc-van-gilst", name: "Marc Van Gilst", country: "USA", focus: "Rejuvenation, metabolism", model: "C. elegans" },
  { slug: "ashley-walker", name: "Ashley Walker", country: "USA", focus: "Vascular aging and Alzheimer's", model: "Mice" },
  { slug: "kristopher-burkewitz", name: "Kristopher Burkewitz", country: "USA", focus: "Organellar alterations with aging", model: "C. elegans" },
  { slug: "elcin-unal", name: "Elçin Ünal", country: "USA", focus: "Meiosis and rejuvenation", model: "Yeast" },
  { slug: "david-walker", name: "David Walker", country: "USA", focus: "Genetics of aging, microbiota", model: "Drosophila" },
  { slug: "nan-hao", name: "Nan Hao", country: "USA", focus: "Single cell aging", model: "Yeast" },
  { slug: "kristin-e-gribble", name: "Kristin E. Gribble", country: "USA", focus: "Genetics & epigenetics of aging", model: "Rotifers" },
  { slug: "daniel-gottschling", name: "Daniel Gottschling", country: "USA", focus: "Aging inheritance with cell division", model: "Yeast" },
  { slug: "matthew-quinn", name: "Matthew Quinn", country: "USA", focus: "Biology of aging", model: "Various" },
  { slug: "patrick-hu", name: "Patrick Hu", country: "USA", focus: "Biology of aging, insulin pathway", model: "C. elegans" },
  { slug: "aric-rogers", name: "Aric Rogers", country: "USA", focus: "Dietary restriction, post-transcriptional", model: "C. elegans" },
  { slug: "jennifer-elisseeff", name: "Jennifer Elisseeff", country: "USA", focus: "Senescence", model: "Mice" },
  { slug: "shelley-berger", name: "Shelley Berger", country: "USA", focus: "Senescence and aging", model: "Cells, yeast, mice, ants" },
  { slug: "francesca-duncan", name: "Francesca E. Duncan", country: "USA", focus: "Reproductive aging", model: "Mammals, humans" },
  { slug: "dorota-skowronska-krawczyk", name: "Dorota Skowronska-Krawczyk", country: "USA", focus: "Nuclear organization in aging", model: "Cell culture, mice" },
  // Founder entry
  { slug: "govind-prakash", name: "Govind Prakash", country: "Multiple (EU / India)", focus: "Biogerontology, bioinformatics, platform building", model: "Multi-species + data" },
];
