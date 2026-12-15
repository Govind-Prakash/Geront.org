import Link from "next/link";
import { WorldMap } from "@/components/WorldMap";
import { INSTITUTES } from "@/data/institutes";
import { UPCOMING_CONFERENCES } from "@/data/conferences";
import { RESEARCHERS } from "@/data/researchers";
import { COMPANIES } from "@/data/companies";
import { CLOCKS } from "@/data/clocks";
import { TRIALS } from "@/data/trials";
import { DATASETS } from "@/data/datasets";
import { TOPICS } from "@/data/topics";
import { LABS } from "@/data/labs";
import { FUNDING } from "@/data/funding";
import { SEMINARS } from "@/data/seminars";

type Category = "people" | "events" | "data" | "discover";

const CATEGORY_LABEL: Record<Category, string> = {
  people: "People",
  events: "Events",
  data: "Data",
  discover: "Discover",
};

const CATEGORY_DOT: Record<Category, string> = {
  people: "bg-emerald-500",
  events: "bg-amber-500",
  data: "bg-indigo-500",
  discover: "bg-rose-500",
};

type Section = {
  href: string;
  title: string;
  category: Category;
  status?: "live" | "building";
  counter?: string;
  preview: string[];
  cta: string;
};

const SECTIONS: Section[] = [
  {
    href: "/researchers",
    title: "Biogerontologists",
    category: "people",
    status: "live",
    counter: `${RESEARCHERS.length} curated`,
    preview: [
      "Steve Horvath", "David Sinclair", "Cynthia Kenyon",
      "Linda Partridge", "Vera Gorbunova", "Judith Campisi",
      "Matt Kaeberlein", "Rafael de Cabo", "Nir Barzilai",
      "Maria Blasco", "Brian Kennedy", "Valter Longo",
    ],
    cta: "Browse researchers",
  },
  {
    href: "/institutes",
    title: "Institutes",
    category: "people",
    status: "live",
    counter: `${INSTITUTES.length} mapped`,
    preview: [
      "Buck Institute", "Max Planck Biology of Ageing",
      "Leibniz FLI Jena", "ERIBA Groningen", "USC Davis",
      "Harvard Glenn", "Einstein Aging", "MIT Glenn",
      "6 Nathan Shock Centers", "CECAD Cologne",
      "Babraham", "CNIO Madrid",
    ],
    cta: "Browse institutes",
  },
  {
    href: "/labs",
    title: "Labs",
    category: "people",
    status: "live",
    counter: `${LABS.length} curated`,
    preview: [
      "Sinclair Lab (Harvard)", "Campisi Lab (Buck)",
      "Kirkland Lab (Mayo)", "Blasco Lab (CNIO)",
      "Gorbunova / Seluanov (Rochester)", "Partridge Lab (UCL)",
      "Brunet Lab (Stanford)", "Wyss-Coray Lab (Stanford)",
    ],
    cta: "Browse labs",
  },
  {
    href: "/companies",
    title: "Companies",
    category: "people",
    status: "live",
    counter: `${COMPANIES.length} companies`,
    preview: [
      "Altos Labs", "Calico", "NewLimit", "Loyal",
      "Retro Biosciences", "BioAge Labs", "Insilico Medicine",
      "Amazentis", "Cleara Biotech", "UNITY Biotechnology",
      "Elevian", "Rejuvenate Bio",
    ],
    cta: "Track companies",
  },
  {
    href: "/conferences",
    title: "Conferences & Deadlines",
    category: "events",
    status: "live",
    counter: `${UPCOMING_CONFERENCES.length} upcoming`,
    preview: [
      "ARDD 2027 · Copenhagen",
      "GSA Annual · New Orleans",
      "Cold Spring Harbor Aging",
      "Gordon Research Conference · Switzerland",
      "EMBO Ageing · Heidelberg",
      "Keystone Aging · Vancouver",
      "Longevity Summit · Dublin",
    ],
    cta: "View schedule",
  },
  {
    href: "/seminars",
    title: "Seminars",
    category: "events",
    status: "live",
    counter: `${SEMINARS.length} series`,
    preview: [
      "Buck weekly series",
      "Harvard Glenn Center seminars",
      "Max Planck Aging colloquium",
      "USC Longevity talks",
      "Francis Crick Ageing seminar",
      "ARDD monthly lectures",
    ],
    cta: "Browse series",
  },
  {
    href: "/jobs",
    title: "Jobs",
    category: "events",
    status: "building",
    preview: [
      "Postdoc at Buck",
      "PhD at FLI Jena",
      "Senior Scientist at Altos",
      "Research Fellow at Max Planck",
      "Computational biologist at NewLimit",
      "Clinical trials lead at Loyal",
    ],
    cta: "Phase 3 — feed",
  },
  {
    href: "/clocks",
    title: "Aging Clocks",
    category: "data",
    status: "live",
    counter: `${CLOCKS.length} clocks`,
    preview: [
      "Horvath 2013 (353 CpG, pan-tissue)",
      "Hannum 2013 (blood)",
      "GrimAge · GrimAge2 (mortality)",
      "PhenoAge · DunedinPACE",
      "OMICmAge · iAge",
      "Proteomic / metabolomic clocks",
    ],
    cta: "Browse clocks",
  },
  {
    href: "/trials",
    title: "Clinical Trials",
    category: "data",
    status: "live",
    counter: `${TRIALS.length} trials`,
    preview: [
      "TAME (metformin)",
      "PEARL (rapamycin)",
      "MILES (metformin)",
      "UBX-1325 (senolytic, AMD)",
      "Fisetin · NMN · α-ketoglutarate",
      "GLP-1 for healthspan endpoints",
    ],
    cta: "Browse trials",
  },
  {
    href: "/data",
    title: "Datasets",
    category: "data",
    status: "live",
    counter: `${DATASETS.length} datasets`,
    preview: [
      "GTEx (aging slices)",
      "UK Biobank (500K aging cohort)",
      "Tabula Muris Senis",
      "Dog Aging Project",
      "InCHIANTI · Rotterdam · BLSA",
      "ITP mouse lifespan data",
    ],
    cta: "Browse datasets",
  },
  {
    href: "/funding",
    title: "Funding",
    category: "data",
    status: "live",
    counter: `${FUNDING.length} programs`,
    preview: [
      "NIH NIA (~$4.5B/yr)",
      "Nathan Shock Centers (6)",
      "EU Horizon aging calls",
      "Wellcome Leap A3",
      "Hevolution Foundation",
      "Impetus Grants",
    ],
    cta: "Browse funders",
  },
  {
    href: "/topics",
    title: "Topics",
    category: "discover",
    status: "live",
    counter: `${TOPICS.length} topics`,
    preview: [
      "Senolytics", "Epigenetic clocks",
      "Cellular reprogramming", "mTOR / rapamycin",
      "NAD+ metabolism", "Autophagy",
      "SASP", "Telomere biology",
      "Mitochondrial dysfunction",
      "Hallmarks of aging",
    ],
    cta: "Explore topics",
  },
  {
    href: "/digest",
    title: "Weekly Digest",
    category: "discover",
    status: "building",
    preview: [
      "LLM-summarized new aging papers.",
      "Automated from PubMed + bioRxiv.",
      "Classified into topics + ranked by novelty.",
      "Shipped to your inbox each Sunday.",
    ],
    cta: "Phase 3 — subscribe",
  },
  {
    href: "/ask",
    title: "Ask Geront",
    category: "discover",
    status: "building",
    preview: [
      "\"Evidence for rapamycin + metformin in mice?\"",
      "\"Phase-2 senolytic trials running now?\"",
      "\"Who has published on klotho + cognition?\"",
      "RAG with inline citations to source papers.",
    ],
    cta: "Phase 4 — ask",
  },
];

export default function Home() {
  return (
    <div>
      <section className="pt-10 pb-6">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
            The aging research intelligence layer
          </p>
          <h1 className="mt-3 font-display text-5xl sm:text-6xl leading-[1.05] tracking-tight">
            The map of aging research.
          </h1>
        </div>

        <div className="mt-8">
          <WorldMap />
        </div>

        <div className="mx-auto max-w-5xl px-6 mt-4">
          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-600 dark:text-zinc-400">
            <div className="flex flex-wrap items-center gap-5">
              <span className="inline-flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                {INSTITUTES.length} research institutes
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="relative inline-block h-3 w-3">
                  <span className="pulse-ring-outer absolute inset-0 rounded-full bg-amber-500/30" />
                  <span className="absolute inset-[3px] rounded-full bg-amber-500 dark:bg-amber-400" />
                </span>
                {UPCOMING_CONFERENCES.length} upcoming conferences
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                href="/ask"
                className="inline-flex items-center rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-black dark:hover:bg-zinc-300"
              >
                Ask Geront
              </Link>
              <Link
                href="/researchers"
                className="inline-flex items-center rounded-md border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900"
              >
                Browse Researchers
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ConferenceStrip />

      <section className="mx-auto max-w-6xl px-6 pb-24 mt-20">
        <div className="flex items-baseline justify-between mb-8">
          <h2 className="font-display text-3xl tracking-tight">
            Explore the graph
          </h2>
          <p className="text-sm text-zinc-500 hidden sm:block">
            Each node reinforces the others — researchers link to labs, labs to
            institutes, trials to compounds, papers to everything.
          </p>
        </div>

        <div className="grid gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-3 rounded-xl overflow-hidden">
          {SECTIONS.map((s) => (
            <SectionCard key={s.href} section={s} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionCard({ section }: { section: Section }) {
  const { href, title, category, status, counter, preview, cta } = section;
  return (
    <Link
      href={href}
      className="group block bg-white dark:bg-zinc-950 p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
    >
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em] text-zinc-500">
        <span className="inline-flex items-center gap-2">
          <span
            className={`inline-block h-1.5 w-1.5 rounded-full ${CATEGORY_DOT[category]}`}
          />
          {CATEGORY_LABEL[category]}
        </span>
        {status === "building" && <span className="text-zinc-400">Building</span>}
        {status === "live" && counter && (
          <span className="text-emerald-600 dark:text-emerald-400">
            {counter}
          </span>
        )}
      </div>

      <h3 className="mt-3 font-display text-2xl tracking-tight">{title}</h3>

      <ul className="mt-4 space-y-1.5 text-sm text-zinc-700 dark:text-zinc-300">
        {preview.slice(0, 8).map((p, i) => (
          <li key={i} className="truncate">
            <span className="text-zinc-400 mr-2">·</span>
            {p}
          </li>
        ))}
      </ul>

      <div className="mt-5 text-sm font-medium text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 inline-flex items-center gap-1">
        {cta}
        <span className="transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </div>
    </Link>
  );
}

function ConferenceStrip() {
  return (
    <section className="mx-auto max-w-6xl px-6 mt-16">
      <div className="flex items-baseline justify-between mb-5">
        <h2 className="font-display text-2xl tracking-tight">
          Next up in the field
        </h2>
        <Link
          href="/conferences"
          className="text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          All conferences →
        </Link>
      </div>
      <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory -mx-6 px-6">
        {UPCOMING_CONFERENCES.map((c) => {
          const date = new Date(c.startDate);
          const month = date.toLocaleString("en", { month: "short" }).toUpperCase();
          const day = date.getDate();
          const year = date.getFullYear();
          return (
            <Link
              key={c.slug}
              href="/conferences"
              className="snap-start shrink-0 w-72 rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 bg-white dark:bg-zinc-950 hover:border-amber-500/60 transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="shrink-0 rounded-md border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-center">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    {month}
                  </div>
                  <div className="font-display text-2xl leading-none mt-0.5">
                    {day}
                  </div>
                  <div className="text-[10px] text-zinc-500 mt-0.5">{year}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm leading-snug">
                    {c.name}
                  </div>
                  <div className="mt-1 text-xs text-zinc-500">
                    {c.city}, {c.country}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
