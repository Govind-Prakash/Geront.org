import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHeader({
  eyebrow,
  title,
  description,
  count,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  count?: ReactNode;
}) {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 pb-6">
      <div className="flex items-baseline justify-between gap-6">
        {eyebrow && (
          <p className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">
            {eyebrow}
          </p>
        )}
        <Link
          href="/"
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Home
        </Link>
      </div>
      <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
      <div className="mt-3 flex items-baseline justify-between gap-6">
        <p className="hidden sm:block max-w-2xl text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {description}
        </p>
        {count && (
          <span className="shrink-0 text-sm text-zinc-500 tabular-nums">{count}</span>
        )}
      </div>
    </header>
  );
}
