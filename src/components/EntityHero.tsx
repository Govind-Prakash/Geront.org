import Link from "next/link";
import type { ReactNode } from "react";

export function EntityHero({
  eyebrow,
  title,
  subtitle,
  description,
  stats,
  avatar,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  description?: string;
  stats?: { label: string; value: ReactNode }[];
  avatar?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800 pb-8">
      <div className="flex items-baseline justify-between gap-6">
        <p className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">
          {eyebrow}
        </p>
        <Link
          href="/"
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Home
        </Link>
      </div>

      <div className="mt-3 flex items-start gap-5">
        {avatar && <div className="shrink-0">{avatar}</div>}
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-5xl tracking-tight leading-[1.05]">
            {title}
          </h1>

          {subtitle && (
            <p className="mt-2 text-lg text-emerald-700 dark:text-emerald-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {description && (
        <p className="mt-4 max-w-3xl text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          {description}
        </p>
      )}

      {stats && stats.length > 0 && (
        <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500">
                {s.label}
              </dt>
              <dd className="mt-0.5 font-display text-2xl tabular-nums">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {children && <div className="mt-6">{children}</div>}
    </header>
  );
}
