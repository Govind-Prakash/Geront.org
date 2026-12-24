"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CHAPTERS, type Chapter } from "./MethodologyNav";

function currentSlug(pathname: string): Chapter["slug"] {
  if (pathname.startsWith("/methodology/selection")) return "selection";
  if (pathname.startsWith("/methodology/ranking")) return "ranking";
  if (pathname.startsWith("/methodology/jobs")) return "jobs";
  return "overview";
}

export function MethodologySidebar() {
  const pathname = usePathname();
  const current = currentSlug(pathname);

  // Which chapters are currently expanded in the sidebar.
  // Baseline: expand the current chapter only. User chevron clicks toggle
  // each independently. On navigation (pathname change) we reset to the new
  // current chapter — the user's prior peeks were ephemeral.
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set([current]));

  useEffect(() => {
    setExpanded(new Set([current]));
  }, [current]);

  const toggle = (slug: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <aside className="hidden lg:block lg:sticky lg:top-24 lg:self-start max-h-[calc(100vh-6rem)] overflow-y-auto pr-2">
      <nav aria-label="Methodology" className="text-[13px]">
        {CHAPTERS.map((c) => {
          const isCurrent = c.slug === current;
          const isOpen = expanded.has(c.slug);
          return (
            <div key={c.slug} className="mb-4">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={isOpen ? `Collapse ${c.shortTitle}` : `Expand ${c.shortTitle}`}
                  onClick={() => toggle(c.slug)}
                  className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-900 dark:hover:text-zinc-200"
                >
                  <span
                    className={`transition-transform ${isOpen ? "rotate-90" : ""}`}
                    aria-hidden
                  >
                    ▸
                  </span>
                </button>
                <Link
                  href={`/methodology/${c.slug === "overview" ? "" : c.slug}`}
                  className={`flex-1 truncate text-[11px] font-semibold uppercase tracking-[0.12em] ${
                    isCurrent
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                  }`}
                >
                  {c.number ? `${c.number} — ${c.shortTitle}` : c.shortTitle}
                </Link>
              </div>

              {isOpen && (
                <ul className="mt-2 ml-5 space-y-1 border-l border-zinc-200 dark:border-zinc-800">
                  {c.items.map((item) => (
                    <li key={item.id}>
                      {isCurrent ? (
                        <a
                          href={`#${item.id}`}
                          className="block -ml-px border-l border-transparent pl-4 py-0.5 text-zinc-600 hover:border-emerald-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-emerald-400 dark:hover:text-zinc-100"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={`/methodology/${c.slug === "overview" ? "" : c.slug}#${item.id}`}
                          className="block -ml-px border-l border-transparent pl-4 py-0.5 text-zinc-600 hover:border-emerald-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-emerald-400 dark:hover:text-zinc-100"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
