import Image from "next/image";
import Link from "next/link";
import {
  RESEARCHERS_LIST as RESEARCHERS,
  type ResearcherListItem as Researcher,
} from "@/data/researchers-list";

function v1Score(r: Researcher): number {
  const c = r.citedBy ?? 0;
  const a = r.agingPaperCount ?? 0;
  const p = r.pubCount ?? r.totalWorks ?? 0;
  if (c <= 0 || a <= 0 || p <= 0) return 0;
  return Math.round(c * Math.min(1, a / p));
}

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// Deterministic color from name so initials chips don't flicker between renders.
function initialsColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) & 0xffffffff;
  const hues = [160, 180, 200, 220, 250, 20, 350];
  return `hsl(${hues[Math.abs(hash) % hues.length]} 60% 45%)`;
}

export function TopResearchersStack() {
  const topThree = [...RESEARCHERS]
    .filter((r) => !r.deceased && r.photo)
    .map((r) => ({ r, score: v1Score(r) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ r }) => r);

  if (topThree.length === 0) return null;

  return (
    <Link
      href="/rank"
      className="group inline-flex items-center gap-3"
      aria-label="See full ranking"
    >
      <div className="flex -space-x-3">
        {topThree.map((r, i) => (
          <Avatar
            key={r.slug}
            researcher={r}
            z={topThree.length - i}
          />
        ))}
      </div>
      <span className="text-[11px] uppercase tracking-[0.12em] text-zinc-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
        Top-ranked
        <span className="ml-1 transition-transform inline-block group-hover:translate-x-0.5">→</span>
      </span>
    </Link>
  );
}

function Avatar({ researcher: r, z }: { researcher: Researcher; z: number }) {
  const title = `${r.name}${r.affiliation ? ` · ${r.affiliation}` : ""}`;
  const common =
    "relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-full ring-2 ring-white dark:ring-black transition-transform hover:z-10 hover:scale-110";

  return (
    <span
      className={common}
      style={{ zIndex: z }}
      title={title}
    >
      {r.photo ? (
        <Image
          src={r.photo}
          alt={r.name}
          width={40}
          height={40}
          className="h-10 w-10 object-cover"
        />
      ) : (
        <span
          className="flex h-10 w-10 items-center justify-center text-[11px] font-semibold text-white"
          style={{ backgroundColor: initialsColor(r.name) }}
        >
          {initials(r.name)}
        </span>
      )}
    </span>
  );
}
