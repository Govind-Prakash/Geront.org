import Link from "next/link";
import { WorldMap } from "@/components/WorldMap";
import { UpcomingConferencesClient } from "./UpcomingConferencesClient";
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
import { INVESTORS } from "@/data/investors";
import { SEMINARS } from "@/data/seminars";
import { THERAPEUTICS } from "@/data/therapeutics";
import { DIAGNOSTICS } from "@/data/diagnostics";
import { JOURNALS } from "@/data/journals";
import { OPPORTUNITIES } from "@/data/opportunities";
import { buildSearchIndex } from "@/lib/search-index";

type Section = {
  href: string;
  title: string;
  status?: "live" | "building";
  count?: number;
  countLabel?: string;
  preview: string[];
};

const SECTIONS: Section[] = [
  { href: "/researchers", title: "Researchers", status: "live", count: RESEARCHERS.length, countLabel: "profiles",
    preview: ["Steve Horvath", "David Sinclair", "Cynthia Kenyon", "Linda Partridge", "Vera Gorbunova", "Judith Campisi", "Matt Kaeberlein", "Rafael de Cabo"] },
  { href: "/institutes", title: "Institutes", status: "live", count: INSTITUTES.length, countLabel: "centres",
    preview: ["Buck Institute", "Max Planck Biology of Ageing", "Leibniz FLI Jena", "ERIBA Groningen", "Harvard Glenn", "Nathan Shock Centers", "CECAD Cologne", "Babraham"] },
  { href: "/labs", title: "Labs", status: "live", count: LABS.length, countLabel: "groups",
    preview: ["Sinclair Lab (Harvard)", "Campisi Lab (Buck)", "Kirkland Lab (Mayo)", "Blasco Lab (CNIO)", "Gorbunova / Seluanov (Rochester)", "Partridge Lab (UCL)", "Brunet Lab (Stanford)", "Wyss-Coray Lab (Stanford)"] },
  { href: "/companies", title: "Companies", status: "live", count: COMPANIES.length, countLabel: "firms",
    preview: ["Altos Labs", "Calico", "NewLimit", "Loyal", "Retro Biosciences", "BioAge Labs", "Insilico Medicine", "UNITY Biotechnology"] },
  { href: "/conferences", title: "Conferences", status: "live", count: UPCOMING_CONFERENCES.length, countLabel: "tracked",
    preview: ["ARDD 2027 · Copenhagen", "GSA Annual · New Orleans", "Cold Spring Harbor Aging", "Gordon Research Conference · Switzerland", "EMBO Ageing · Heidelberg", "Keystone Aging · Vancouver", "Longevity Summit · Dublin"] },
  { href: "/seminars", title: "Seminars", status: "live", count: SEMINARS.length, countLabel: "series",
    preview: ["Buck weekly series", "Harvard Glenn Center seminars", "Max Planck Aging colloquium", "USC Longevity talks", "Francis Crick Ageing seminar", "ARDD monthly lectures"] },
  { href: "/opportunities", title: "Funding Opportunities", status: "live", count: OPPORTUNITIES.length, countLabel: "open calls",
    preview: ["NIA Start-Up Challenge", "AFAR / Glenn Junior Faculty", "Pilot research grants", "Postdoc fellowships (aging biology)", "Training programs (NIA T32)", "Prizes & accelerators"] },
  { href: "/jobs", title: "Jobs", status: "building",
    preview: ["Postdoc at Buck", "PhD at FLI Jena", "Senior Scientist at Altos", "Research Fellow at Max Planck", "Computational biologist at NewLimit"] },
  { href: "/clocks", title: "Aging Clocks", status: "live", count: CLOCKS.length, countLabel: "clocks",
    preview: ["Horvath 2013 (353 CpG, pan-tissue)", "Hannum 2013 (blood)", "GrimAge · GrimAge2 (mortality)", "PhenoAge · DunedinPACE", "OMICmAge · iAge", "Proteomic / metabolomic clocks"] },
  { href: "/therapeutics", title: "Therapeutics", status: "live", count: THERAPEUTICS.length, countLabel: "candidates",
    preview: ["Rapamycin (ITP + mTOR)", "Acarbose (ITP)", "NDGA (ITP, male-only)", "17α-estradiol (ITP)", "Senolytics (D+Q, fisetin)", "Metformin · α-ketoglutarate"] },
  { href: "/diagnostics", title: "Diagnostics", status: "live", count: DIAGNOSTICS.length, countLabel: "tests",
    preview: ["Epigenetic clocks (DNAm)", "Glycan age", "Proteomic panels", "Grip strength / gait speed", "Standard eye exam", "Consumer biomarker panels"] },
  { href: "/trials", title: "Clinical Trials", status: "live", count: TRIALS.length, countLabel: "trials",
    preview: ["TAME (metformin)", "PEARL (rapamycin)", "MILES (metformin)", "UBX-1325 (senolytic, AMD)", "Fisetin · NMN · α-ketoglutarate", "GLP-1 for healthspan endpoints"] },
  { href: "/journals", title: "Journals", status: "live", count: JOURNALS.length, countLabel: "journals",
    preview: ["Nature Aging", "Aging Cell", "GeroScience", "Mechanisms of Ageing and Development", "Journals of Gerontology A/B", "Lancet Healthy Longevity"] },
  { href: "/data", title: "Datasets", status: "live", count: DATASETS.length, countLabel: "datasets",
    preview: ["GTEx (aging slices)", "UK Biobank (500K aging cohort)", "Tabula Muris Senis", "Dog Aging Project", "InCHIANTI · Rotterdam · BLSA", "ITP mouse lifespan data"] },
  { href: "/funding", title: "Grants & Funding", status: "live", count: FUNDING.length, countLabel: "programs",
    preview: ["NIH NIA (~$4.5B/yr)", "Nathan Shock Centers (6)", "EU Horizon aging calls", "Wellcome Leap A3", "Hevolution Foundation", "Impetus Grants"] },
  { href: "/investors", title: "Investors", status: "live", count: INVESTORS.length, countLabel: "funds",
    preview: ["Khosla Ventures", "Healthspan Capital", "Kizoo Tech Ventures", "LongevityTech Fund", "Formic Ventures", "VitaDAO", "Karl Pfleger (angel)"] },
  { href: "/topics", title: "Topics", status: "live", count: TOPICS.length, countLabel: "topics",
    preview: ["Senolytics", "Epigenetic clocks", "Cellular reprogramming", "mTOR / rapamycin", "NAD+ metabolism", "Autophagy", "SASP", "Telomere biology"] },
  { href: "/digest", title: "Weekly Digest", status: "building",
    preview: ["LLM-summarized new aging papers.", "Automated from PubMed + bioRxiv.", "Classified into topics + ranked by novelty.", "Shipped to your inbox each Sunday."] },
  { href: "/ask", title: "Ask Geront", status: "building",
    preview: ["\"Evidence for rapamycin + metformin in mice?\"", "\"Phase-2 senolytic trials running now?\"", "\"Who has published on klotho + cognition?\"", "RAG with inline citations to source papers."] },
];

export default function Home() {
  const stats: [string, number][] = [
    ["researchers", RESEARCHERS.length],
    ["labs", LABS.length],
    ["institutes", INSTITUTES.length],
    ["companies", COMPANIES.length],
    ["investors", INVESTORS.length],
    ["therapeutics", THERAPEUTICS.length],
    ["clinical trials", TRIALS.length],
    ["clocks", CLOCKS.length],
    ["journals", JOURNALS.length],
    ["topics", TOPICS.length],
    ["conferences", UPCOMING_CONFERENCES.length],
    ["opportunities", OPPORTUNITIES.length],
  ];

  return (
    <div>
      <section>
        <WorldMap searchIndex={buildSearchIndex()} />

        <div className="mx-auto max-w-6xl px-6 mt-4 mb-6">
          <div className="text-xs text-zinc-500 flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
            {stats.map(([label, n], i) => (
              <span key={label} className={i === 0 ? "" : ""}>
                <span className="text-zinc-700 dark:text-zinc-300 font-medium">{n.toLocaleString()}</span>{" "}
                {label}
                {i < stats.length - 1 ? " ·" : ""}
              </span>
            ))}
          </div>
        </div>
      </section>

      <UpcomingConferencesClient all={UPCOMING_CONFERENCES} />

      <section className="mx-auto max-w-6xl px-6 pb-24 mt-20">
        <h2 className="text-sm font-medium uppercase tracking-[0.15em] text-zinc-500 mb-6">
          Explore the dataset
        </h2>

        <div className="grid gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s) => (
            <SectionCard key={s.href} section={s} />
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionCard({ section }: { section: Section }) {
  const { href, title, status, count, countLabel, preview } = section;
  return (
    <Link
      href={href}
      className="group block bg-white dark:bg-zinc-950 p-6 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors"
    >
      <div className="flex items-baseline justify-between">
        <h3 className="text-lg font-semibold tracking-tight">
          {title}
          {typeof count === "number" && (
            <span className="ml-2 text-xs font-normal text-zinc-500 tabular-nums">
              {count.toLocaleString()}
            </span>
          )}
        </h3>
        {status === "building" && (
          <span className="text-[10px] uppercase tracking-[0.15em] text-zinc-400">
            Building
          </span>
        )}
      </div>

      <ul className="mt-3 space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
        {preview.slice(0, 6).map((p, i) => (
          <li key={i} className="truncate">
            {p}
          </li>
        ))}
      </ul>

      <div className="mt-4 text-xs text-zinc-500 group-hover:text-zinc-900 dark:group-hover:text-zinc-100 inline-flex items-center gap-1">
        {status === "building" ? "Coming soon" : countLabel || "View"}
        <span className="transition-transform group-hover:translate-x-0.5">→</span>
      </div>
    </Link>
  );
}
