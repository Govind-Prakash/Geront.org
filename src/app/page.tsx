import Link from "next/link";
import { WorldMap } from "@/components/WorldMap";
import { INSTITUTES } from "@/data/institutes";
import { UPCOMING_CONFERENCES } from "@/data/conferences";

const SECTIONS = [
  { href: "/researchers", title: "Researchers", desc: "Every aging researcher, auto-populated from OpenAlex. Faceted by topic, model organism, methods, and institute." },
  { href: "/institutes", title: "Institutes", desc: "Buck, Max Planck Aging, Leibniz FLI, ERIBA, Nathan Shock Centers — every dedicated aging research center." },
  { href: "/companies", title: "Companies", desc: "Altos, Calico, NewLimit, Loyal, Retro, BioAge — the longevity biotech landscape." },
  { href: "/conferences", title: "Conferences & Deadlines", desc: "ARDD, GSA, Cold Spring Harbor Aging, Gordon Research Conference — with abstract and travel-grant deadlines." },
  { href: "/seminars", title: "Seminars", desc: "Weekly aging-field Zoom talks, aggregated. iCal subscribe." },
  { href: "/trials", title: "Clinical Trials", desc: "Gerotherapeutic trials from ClinicalTrials.gov — rapamycin, metformin, senolytics, GLP-1s and more." },
  { href: "/clocks", title: "Aging Clocks", desc: "Horvath, Hannum, GrimAge, PhenoAge, DunedinPACE — every published aging clock with benchmarks." },
  { href: "/funding", title: "Funding", desc: "NIH RePORTER and EU CORDIS — where the aging money flows, visualized." },
  { href: "/data", title: "Datasets", desc: "GTEx, UK Biobank, Tabula Muris Senis, Dog Aging Project — the field's public data." },
  { href: "/jobs", title: "Jobs", desc: "Academic postdoc and industry positions in aging research, auto-aggregated." },
  { href: "/topics", title: "Topics", desc: "Senolytics, epigenetic clocks, autophagy, mitochondria, telomeres — one page per topic." },
  { href: "/digest", title: "Weekly Digest", desc: "LLM-summarized new aging papers, every week." },
];

export default function Home() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-6 pt-14 pb-10">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-tight">
            The aging research intelligence layer.
          </h1>
          <p className="mt-5 max-w-2xl mx-auto text-lg text-zinc-600 dark:text-zinc-400">
            A map of every researcher, lab, institute, paper, grant, trial, and
            conference in the aging field — with an LLM that answers questions
            by citing the field&apos;s own literature.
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

        <div className="mt-10">
          <WorldMap />
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <Stat value={INSTITUTES.length.toString() + "+"} label="Institutes mapped" />
          <Stat value={UPCOMING_CONFERENCES.length.toString()} label="Conferences this year" />
          <Stat value="10K+" label="Researchers (Phase 1)" soon />
          <Stat value="50K+" label="Papers indexed (Phase 4)" soon />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500 mb-5">
          Explore the graph
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="group rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold">{s.title}</h3>
                <span className="text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-100">
                  →
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {s.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ value, label, soon }: { value: string; label: string; soon?: boolean }) {
  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="mt-1 text-xs text-zinc-500">
        {label}
        {soon && <span className="ml-1 text-zinc-400">(soon)</span>}
      </div>
    </div>
  );
}
