// Shown instantly during route transition, replaced when the real
// page is ready. Can't show slug-specific data (the route hasn't
// resolved the slug yet) — this is a generic researcher-page shell.

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12 animate-pulse">
      {/* Hero */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <div className="flex items-baseline justify-between gap-6">
          <div className="h-3 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
        <div className="mt-3 flex items-start gap-5">
          <div className="h-[88px] w-[88px] shrink-0 rounded-full bg-zinc-200 dark:bg-zinc-800" />
          <div className="min-w-0 flex-1 space-y-3">
            <div className="h-10 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-4 w-1/2 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="h-2 w-16 rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-6 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
          ))}
        </div>
      </div>

      {/* Content area */}
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <div className="h-3 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="space-y-2">
            <div className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-3 w-5/6 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-3 w-3/4 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
        <aside className="space-y-4">
          <div className="h-20 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-20 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        </aside>
      </div>
    </div>
  );
}
