import Link from "next/link";
import {
  Users,
  Microscope,
  Building2,
  Factory,
  CalendarDays,
  Video,
  Briefcase,
  FlaskConical,
  Clock,
  Database,
  Coins,
  Tag,
  Mail,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { WorldMap } from "@/components/WorldMap";
import { INSTITUTES } from "@/data/institutes";
import { UPCOMING_CONFERENCES } from "@/data/conferences";

type Category = "people" | "events" | "data" | "discover";

const CATEGORY_STYLE: Record<Category, string> = {
  people: "border-l-emerald-500 dark:border-l-emerald-400",
  events: "border-l-amber-500 dark:border-l-amber-400",
  data: "border-l-indigo-500 dark:border-l-indigo-400",
  discover: "border-l-rose-500 dark:border-l-rose-400",
};

const CATEGORY_ICON_STYLE: Record<Category, string> = {
  people: "text-emerald-600 dark:text-emerald-400",
  events: "text-amber-600 dark:text-amber-400",
  data: "text-indigo-600 dark:text-indigo-400",
  discover: "text-rose-600 dark:text-rose-400",
};

const SECTIONS: {
  href: string;
  title: string;
  desc: string;
  category: Category;
  Icon: LucideIcon;
}[] = [
  { href: "/researchers", title: "Researchers", desc: "Every aging researcher, auto-populated from OpenAlex. Faceted by topic, model organism, methods, and institute.", category: "people", Icon: Users },
  { href: "/labs", title: "Labs", desc: "Research groups clustered from PI and co-author networks.", category: "people", Icon: Microscope },
  { href: "/institutes", title: "Institutes", desc: "Buck, Max Planck Aging, Leibniz FLI, ERIBA, Nathan Shock Centers — every dedicated aging research center.", category: "people", Icon: Building2 },
  { href: "/companies", title: "Companies", desc: "Altos, Calico, NewLimit, Loyal, Retro, BioAge — the longevity biotech landscape.", category: "people", Icon: Factory },
  { href: "/conferences", title: "Conferences & Deadlines", desc: "ARDD, GSA, Cold Spring Harbor Aging, Gordon Research Conference — with abstract and travel-grant deadlines.", category: "events", Icon: CalendarDays },
  { href: "/seminars", title: "Seminars", desc: "Weekly aging-field Zoom talks, aggregated. iCal subscribe.", category: "events", Icon: Video },
  { href: "/jobs", title: "Jobs", desc: "Academic postdoc and industry positions in aging research.", category: "events", Icon: Briefcase },
  { href: "/trials", title: "Clinical Trials", desc: "Gerotherapeutic trials from ClinicalTrials.gov — rapamycin, metformin, senolytics, GLP-1s and more.", category: "data", Icon: FlaskConical },
  { href: "/clocks", title: "Aging Clocks", desc: "Horvath, Hannum, GrimAge, PhenoAge, DunedinPACE — every published aging clock with benchmarks.", category: "data", Icon: Clock },
  { href: "/data", title: "Datasets", desc: "GTEx, UK Biobank, Tabula Muris Senis, Dog Aging Project — the field's public data.", category: "data", Icon: Database },
  { href: "/funding", title: "Funding", desc: "NIH RePORTER and EU CORDIS — where the aging money flows, visualized.", category: "data", Icon: Coins },
  { href: "/topics", title: "Topics", desc: "Senolytics, epigenetic clocks, autophagy, mitochondria, telomeres — one page per topic.", category: "discover", Icon: Tag },
  { href: "/digest", title: "Weekly Digest", desc: "LLM-summarized new aging papers, every week.", category: "discover", Icon: Mail },
  { href: "/ask", title: "Ask Geront", desc: "RAG over the aging literature. Ask anything, get cited answers.", category: "discover", Icon: Sparkles },
];

const AMBER_PULSE =
  "relative inline-block h-2 w-2 rounded-full bg-amber-500 before:absolute before:inset-0 before:rounded-full before:bg-amber-500/40 before:animate-ping";

export default function Home() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-10">
        <div className="text-center">
          <h1 className="font-display text-5xl sm:text-6xl leading-[1.05] tracking-tight">
            The map of aging research.
          </h1>
          <p className="mt-5 max-w-xl mx-auto text-base sm:text-lg text-zinc-600 dark:text-zinc-400">
            Every researcher, lab, institute, clock, and trial — with an LLM
            that answers questions by citing the field&apos;s own literature.
          </p>
          <div className="mt-7 flex items-center justify-center gap-3">
            <Link
              href="/ask"
              className="inline-flex items-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-black dark:hover:bg-zinc-300"
            >
              Ask Geront
            </Link>
            <Link
              href="/researchers"
              className="inline-flex items-center rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              Browse Researchers
            </Link>
          </div>
        </div>

        <div className="mt-12">
          <WorldMap />
        </div>

        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 divide-x divide-zinc-200 dark:divide-zinc-800">
          <Stat value={INSTITUTES.length.toString()} label="Institutes mapped" />
          <Stat value={UPCOMING_CONFERENCES.length.toString()} label="Upcoming conferences" />
          <Stat label="Researchers" status="Building" />
          <Stat label="Paper corpus" status="Building" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-5">
          Explore the graph
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map(({ href, title, desc, category, Icon }) => (
            <Link
              key={href}
              href={href}
              className={`group rounded-xl border border-zinc-200 dark:border-zinc-800 border-l-4 ${CATEGORY_STYLE[category]} p-5 bg-white dark:bg-zinc-950 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`h-4 w-4 ${CATEGORY_ICON_STYLE[category]}`} />
                  <h3 className="text-base font-semibold">{title}</h3>
                </div>
                <span className="text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:group-hover:text-zinc-100">
                  →
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {desc}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({
  value,
  label,
  status,
}: {
  value?: string;
  label: string;
  status?: string;
}) {
  return (
    <div className="px-4 first:pl-0 last:pr-0">
      {value ? (
        <div className="font-display text-4xl sm:text-5xl leading-none">
          {value}
        </div>
      ) : (
        <div className="flex items-center gap-2 h-10 sm:h-12">
          <span className={AMBER_PULSE} />
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            {status}
          </span>
        </div>
      )}
      <div className="mt-2 text-xs uppercase tracking-wider text-zinc-500">
        {label}
      </div>
    </div>
  );
}
