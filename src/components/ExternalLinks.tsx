export type ExternalLink = {
  label: string;
  href: string;
};

export function ExternalLinks({
  label = "Open on",
  links,
}: {
  label?: string;
  links: ExternalLink[];
}) {
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs">
      <span className="uppercase tracking-[0.15em] text-zinc-500">{label}</span>
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noreferrer"
          className="text-zinc-700 dark:text-zinc-300 hover:text-emerald-600 dark:hover:text-emerald-400 underline underline-offset-2"
        >
          {l.label}
        </a>
      ))}
    </div>
  );
}
