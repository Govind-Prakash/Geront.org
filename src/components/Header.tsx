"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";

const PRIMARY = [
  { href: "/researchers", label: "Researchers" },
  { href: "/institutes", label: "Institutes" },
  { href: "/conferences", label: "Conferences" },
];

const EXPLORE_GROUPS: { heading: string; items: { href: string; label: string }[] }[] = [
  {
    heading: "People",
    items: [
      { href: "/labs", label: "Labs" },
      { href: "/companies", label: "Companies" },
      { href: "/investors", label: "Investors" },
    ],
  },
  {
    heading: "Open Calls",
    items: [
      { href: "/opportunities", label: "Funding Opportunities" },
      { href: "/seminars", label: "Seminars" },
      { href: "/jobs", label: "Jobs" },
    ],
  },
  {
    heading: "Interventions",
    items: [
      { href: "/therapeutics", label: "Therapeutics" },
      { href: "/diagnostics", label: "Diagnostics" },
      { href: "/trials", label: "Clinical Trials" },
      { href: "/clocks", label: "Aging Clocks" },
    ],
  },
  {
    heading: "Reference",
    items: [
      { href: "/journals", label: "Journals" },
      { href: "/topics", label: "Topics" },
      { href: "/data", label: "Datasets" },
      { href: "/funding", label: "Grants & Funding" },
    ],
  },
  {
    heading: "Discover",
    items: [
      { href: "/digest", label: "Weekly Digest" },
    ],
  },
];

export function Header() {
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-black/80">
      <div className="mx-auto max-w-7xl px-6 py-3 flex items-center justify-between gap-6">
        <Link href="/" aria-label="Geront home" className="flex items-center">
          <Image
            src="/geront-images/geront.org.png"
            alt="Geront"
            width={876}
            height={200}
            priority
            className="h-7 w-auto dark:invert"
          />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-zinc-600 dark:text-zinc-400">
          {PRIMARY.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              {item.label}
            </Link>
          ))}

          <div
            className="relative"
            onMouseEnter={() => setExploreOpen(true)}
            onMouseLeave={() => setExploreOpen(false)}
          >
            <button
              type="button"
              onClick={() => setExploreOpen((v) => !v)}
              className="hover:text-zinc-900 dark:hover:text-zinc-100 inline-flex items-center gap-1"
            >
              Explore
              <span className="text-xs">▾</span>
            </button>
            {exploreOpen && (
              <div className="absolute right-0 top-full pt-2 w-60">
                <div className="rounded-lg border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-800 dark:bg-zinc-950 max-h-[80vh] overflow-y-auto">
                  {EXPLORE_GROUPS.map((group, i) => (
                    <div key={group.heading} className={i > 0 ? "mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-900" : ""}>
                      <div className="px-3 pt-1 pb-0.5 text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-400">
                        {group.heading}
                      </div>
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="block rounded-md px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
          <Link
            href="/ask"
            className="hidden md:inline-flex items-center rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-black dark:hover:bg-zinc-300"
          >
            Ask Geront
          </Link>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
          <button
            type="button"
            aria-label="Toggle menu"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden rounded-md border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700"
          >
            Menu
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-zinc-200 dark:border-zinc-800">
          <ul className="px-6 py-3 space-y-1 text-sm">
            {PRIMARY.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block py-1.5 text-zinc-700 dark:text-zinc-300"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {EXPLORE_GROUPS.map((group) => (
              <li key={group.heading} className="pt-3">
                <div className="px-0 pb-1 text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-400">
                  {group.heading}
                </div>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block py-1.5 text-zinc-700 dark:text-zinc-300"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
            <li className="pt-3">
              <Link
                href="/ask"
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-zinc-700 dark:text-zinc-300"
              >
                Ask Geront
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
