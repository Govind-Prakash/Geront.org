import Link from "next/link";

export function Placeholder({
  title,
  phase,
  summary,
}: {
  title: string;
  phase: string;
  summary: string;
}) {
  return (
    <section className="mx-auto max-w-3xl px-6 py-24">
      <p className="text-xs uppercase tracking-wide text-zinc-500">{phase}</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
        {summary}
      </p>
      <div className="mt-8 rounded-lg border border-dashed border-zinc-300 dark:border-zinc-700 p-6 text-sm text-zinc-500">
        Under construction. The scope and data sources for this section are
        locked in the project plan — this page will fill in as the ingestion
        pipelines come online.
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
