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
import { INVESTORS } from "@/data/investors";
import { SEMINARS } from "@/data/seminars";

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
  { href: "/jobs", title: "Jobs", status: "building",
    preview: ["Postdoc at Buck", "PhD at FLI Jena", "Senior Scientist at Altos", "Research Fellow at Max Planck", "Computational biologist at NewLimit"] },
  { href: "/clocks", title: "Aging Clocks", status: "live", count: CLOCKS.length, countLabel: "clocks",
    preview: ["Horvath 2013 (353 CpG, pan-tissue)", "Hannum 2013 (blood)", "GrimAge · GrimAge2 (mortality)", "PhenoAge · DunedinPACE", "OMICmAge · iAge", "Proteomic / metabolomic clocks"] },
  { href: "/trials", title: "Clinical Trials", status: "live", count: TRIALS.length, countLabel: "trials",
    preview: ["TAME (metformin)", "PEARL (rapamycin)", "MILES (metformin)", "UBX-1325 (senolytic, AMD)", "Fisetin · NMN · α-ketoglutarate", "GLP-1 for healthspan endpoints"] },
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

function fmtDateShort(iso: string) {
  const d = new Date(iso), e = new Date(iso);
  return d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
}

function dateRange(start: string, end: string) {
  const sD = new Date(start), eD = new Date(end);
  const sameMonth = sD.getMonth() === eD.getMonth() && sD.getFullYear() === eD.getFullYear();
  if (sameMonth) {
    return `${sD.toLocaleDateString("en", { month: "short", day: "numeric" })}–${eD.getDate()}, ${eD.getFullYear()}`;
  }
  return `${sD.toLocaleDateString("en", { month: "short", day: "numeric" })} – ${eD.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}`;
}

export default function Home() {
  const upcoming = UPCOMING_CONFERENCES
    .filter((c) => new Date(c.startDate).getTime() >= Date.now())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 5);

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
          <div className="text-xs text-zinc-500 tabular-nums">
            {INSTITUTES.length.toLocaleString()} research institutes · {UPCOMING_CONFERENCES.length} upcoming conferences
          </div>
        </div>
      </section>

      <UpcomingConferences items={upcoming} />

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

function UpcomingConferences({ items }: { items: typeof UPCOMING_CONFERENCES }) {
  return (
    <section className="mx-auto max-w-6xl px-6 mt-16">
      <div className="flex items-baseline justify-between mb-4">
        <h2 className="text-sm font-medium uppercase tracking-[0.15em] text-zinc-500">
          Upcoming conferences
        </h2>
        <Link
          href="/conferences"
          className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          All conferences →
        </Link>
      </div>
      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {items.map((c) => (
          <li key={c.slug} className="py-3">
            <Link
              href={c.url || "/conferences"}
              target={c.url ? "_blank" : undefined}
              rel={c.url ? "noreferrer" : undefined}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1 hover:text-emerald-600 dark:hover:text-emerald-400"
            >
              <span className="text-xs tabular-nums text-zinc-500 w-36 shrink-0">
                {dateRange(c.startDate, c.endDate)}
              </span>
              <span className="font-medium text-sm flex-1 min-w-0">{c.name}</span>
              <span className="text-xs text-zinc-500">
                {c.city}, {c.country}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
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
