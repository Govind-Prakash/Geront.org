import Link from "next/link";
import type { ReactNode } from "react";

export type RelatedItem = {
  href?: string;
  title: ReactNode;
  meta?: ReactNode;
  badge?: ReactNode;
};

const DOT_COLOR = {
  people: "bg-emerald-500",
  events: "bg-amber-500",
  data: "bg-indigo-500",
  discover: "bg-rose-500",
} as const;

export function RelatedList({
  title,
  category,
  items,
  seeAllHref,
  seeAllLabel,
  emptyNote,
  totalCount,
  variant = "list",
}: {
  title: string;
  category: keyof typeof DOT_COLOR;
  items: RelatedItem[];
  seeAllHref?: string;
  seeAllLabel?: string;
  emptyNote?: string;
  totalCount?: number;
  variant?: "list" | "grid";
}) {
  const displayCount = totalCount ?? items.length;
  const showSeeAll =
    items.length > 0 && seeAllHref && displayCount > items.length;
  return (
    <section>
      <div className="mb-3">
        <h2 className="text-sm font-medium tracking-tight flex items-baseline gap-2">
          {title}
          <span className="text-xs text-zinc-500 tabular-nums">
            {displayCount.toLocaleString()}
          </span>
        </h2>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-6 text-sm text-zinc-500">
          {emptyNote ?? "Nothing to show here yet."}
        </div>
      ) : variant === "grid" ? (
        <ul className="grid gap-px bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <li key={i}>
              {item.href ? (
                <Link
                  href={item.href}
                  className="block bg-white dark:bg-zinc-950 p-3 hover:bg-zinc-50 dark:hover:bg-zinc-900 h-full"
                >
                  <GridItemContent item={item} />
                </Link>
              ) : (
                <div className="block bg-white dark:bg-zinc-950 p-3 h-full">
                  <GridItemContent item={item} />
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
          {items.map((item, i) => {
            const content = (
              <>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-sm">{item.title}</div>
                  {item.meta && (
                    <div className="text-xs text-zinc-500 mt-0.5">{item.meta}</div>
                  )}
                </div>
                {item.badge && (
                  <div className="shrink-0 ml-3 text-xs text-zinc-500">{item.badge}</div>
                )}
              </>
            );
            return (
              <li
                key={i}
                className="py-2.5 flex items-start gap-3 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 -mx-3 px-3 rounded transition-colors"
              >
                {item.href ? (
                  <Link href={item.href} className="flex items-start gap-3 flex-1 min-w-0">
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-start gap-3 flex-1 min-w-0">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {showSeeAll && (
        <div className="mt-3">
          <Link
            href={seeAllHref!}
            className="text-xs text-zinc-500 hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            {seeAllLabel ?? `See all ${displayCount.toLocaleString()} →`}
          </Link>
        </div>
      )}
    </section>
  );
}

function GridItemContent({ item }: { item: RelatedItem }) {
  return (
    <>
      <div className="flex items-baseline justify-between gap-2">
        <div className="font-medium text-sm leading-tight min-w-0 truncate">{item.title}</div>
        {item.badge && (
          <div className="shrink-0 text-[10px] text-zinc-500">{item.badge}</div>
        )}
      </div>
      {item.meta && (
        <div className="text-xs text-zinc-500 mt-1 line-clamp-2 leading-relaxed">{item.meta}</div>
      )}
    </>
  );
}
