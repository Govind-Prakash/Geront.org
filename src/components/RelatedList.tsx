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
}: {
  title: string;
  category: keyof typeof DOT_COLOR;
  items: RelatedItem[];
  seeAllHref?: string;
  seeAllLabel?: string;
  emptyNote?: string;
}) {
  return (
    <section>
      <div className="flex items-baseline justify-between mb-3">
        <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 flex items-center gap-2">
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${DOT_COLOR[category]}`} />
          {title}
          <span className="text-zinc-400 ml-1 normal-case tracking-normal">
            ({items.length})
          </span>
        </h2>
        {items.length > 0 && seeAllHref && (
          <Link
            href={seeAllHref}
            className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            {seeAllLabel ?? "See all →"}
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-6 text-sm text-zinc-500">
          {emptyNote ?? "Phase 1 ingestion will expand this."}
        </div>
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
    </section>
  );
}
