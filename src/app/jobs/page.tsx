import { SectionHeader } from "@/components/SectionHeader";
import jobsData from "@/data/jobs.json";
import { JobsExplorer, RelativeTime } from "./JobsExplorer";

type Job = {
  id: string;
  title: string;
  type: string;
  companyName: string;
  companySite: string;
  source: string;
  department: string | null;
  location: string;
  locationType: "remote" | null;
  url: string;
  postedAt: string | null;
  summary: string;
};

type JobsFile = {
  meta: { fetchedAt: string; total: number };
  jobs: Job[];
};

export const metadata = {
  title: "Jobs",
  description:
    "Open positions in aging biology and longevity biotech. Search PhDs, postdocs, scientist, engineering, and operations roles. Live-aggregated from company career pages.",
};

const JOB_TYPES = [
  { key: "phd", label: "PhD" },
  { key: "postdoc", label: "Postdoc" },
  { key: "intern", label: "Intern" },
  { key: "research-associate", label: "Research Associate" },
  { key: "scientist", label: "Scientist" },
  { key: "senior-scientist", label: "Senior / Principal Scientist" },
  { key: "director", label: "Director / Leadership" },
  { key: "engineering", label: "Engineering" },
  { key: "technician", label: "Technician" },
  { key: "operations", label: "Operations / Clinical / Regulatory" },
  { key: "other", label: "Other" },
];

export default function Page() {
  const { meta, jobs } = jobsData as JobsFile;
  const companies = new Set(jobs.map((j) => j.companyName)).size;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Open Calls"
        title="Jobs"
        description="PhDs, postdocs, scientist, engineering, and operations roles in aging biology and longevity biotech. Search and filter below. Each listing links to the company's own application page. Academic sources (Euraxess, Nature Careers) and PI matching coming next."
        count={
          <>
            {jobs.length} open · {companies} companies · refreshed{" "}
            <RelativeTime iso={meta.fetchedAt} />
          </>
        }
      />

      <JobsExplorer jobs={jobs} types={JOB_TYPES} />

      <footer className="mt-20 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800">
        Listings aggregated from public ATS feeds (Greenhouse, Lever). Clicking a listing opens the
        company&rsquo;s own application page. If a position is no longer open, it&rsquo;s because the
        company removed it from their ATS — we re-sync weekly. Suggest a company to add on{" "}
        <a
          href="https://github.com/Govind-Prakash/Geront.org/issues"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
        >
          GitHub
        </a>
        .
      </footer>
    </div>
  );
}
