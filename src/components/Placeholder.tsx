import Link from "next/link";

export function Placeholder({
  title,
  eyebrow = "Coming soon",
  summary,
}: {
  title: string;
  eyebrow?: string;
  summary: string;
}) {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24">
      <p className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">{eyebrow}</p>
      <h1 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="hidden sm:block mt-4 text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
        {summary}
      </p>
      <div className="mt-8 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-6 text-sm text-zinc-500">
        This section is in active development. Check back soon.
      </div>
      <Link
        href="/"
        className="mt-6 inline-flex text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
      >
        ← Back to home
      </Link>
    </section>
  );
}
