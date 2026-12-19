import Image from "next/image";
import Link from "next/link";
import { Mail, Rss } from "lucide-react";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M12 .5C5.73.5.5 5.73.5 12.02c0 5.1 3.3 9.42 7.88 10.95.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.97.1-.75.4-1.26.73-1.55-2.56-.3-5.26-1.28-5.26-5.68 0-1.26.45-2.28 1.19-3.08-.12-.3-.52-1.47.11-3.07 0 0 .98-.32 3.2 1.18a11.1 11.1 0 0 1 5.82 0c2.22-1.5 3.2-1.18 3.2-1.18.63 1.6.23 2.77.11 3.07.74.8 1.19 1.82 1.19 3.08 0 4.41-2.7 5.38-5.28 5.66.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.52 11.52 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

const COLUMNS = [
  {
    heading: "People",
    links: [
      { href: "/researchers", label: "Researchers" },
      { href: "/labs", label: "Labs" },
      { href: "/institutes", label: "Institutes" },
      { href: "/companies", label: "Companies" },
      { href: "/investors", label: "Investors" },
    ],
  },
  {
    heading: "Open Calls",
    links: [
      { href: "/conferences", label: "Conferences" },
      { href: "/opportunities", label: "Funding Opportunities" },
      { href: "/seminars", label: "Seminars" },
      { href: "/jobs", label: "Jobs" },
    ],
  },
  {
    heading: "Interventions",
    links: [
      { href: "/therapeutics", label: "Therapeutics" },
      { href: "/diagnostics", label: "Diagnostics" },
      { href: "/trials", label: "Clinical Trials" },
      { href: "/clocks", label: "Aging Clocks" },
    ],
  },
  {
    heading: "Reference",
    links: [
      { href: "/journals", label: "Journals" },
      { href: "/topics", label: "Topics" },
      { href: "/data", label: "Datasets" },
      { href: "/funding", label: "Grants & Funding" },
    ],
  },
  {
    heading: "Discover",
    links: [
      { href: "/digest", label: "Weekly Digest" },
      { href: "/ask", label: "Ask Geront" },
      { href: "/about", label: "About" },
      { href: "/credits", label: "Photo credits" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h4 className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-3">
                {col.heading}
              </h4>
              <ul className="space-y-2">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-zinc-700 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3 text-sm text-zinc-500">
            <Link href="/" aria-label="Geront home">
              <Image
                src="/geront-images/geront.org.png"
                alt="Geront"
                width={876}
                height={200}
                className="h-5 w-auto dark:invert hover:opacity-80 transition-opacity"
              />
            </Link>
            <span>· The aging research intelligence layer · © 2026</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Govind-Prakash/Geront.org"
              target="_blank"
              rel="noreferrer"
              className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              aria-label="GitHub repository"
            >
              <GithubIcon className="h-4 w-4" />
            </a>
            <Link
              href="/digest"
              className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              aria-label="Weekly digest"
            >
              <Mail className="h-4 w-4" />
            </Link>
            <Link
              href="/seminars"
              className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
              aria-label="Seminar feed"
            >
              <Rss className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
