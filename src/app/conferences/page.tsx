import { SectionHeader } from "@/components/SectionHeader";
import { Countdown } from "@/components/Countdown";
import { UPCOMING_CONFERENCES } from "@/data/conferences";

export const metadata = { title: "Conferences & Deadlines" };

function fmtDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" });
}

export default function Page() {
  const sorted = [...UPCOMING_CONFERENCES].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Events"
        title="Conferences & Deadlines"
        description="Upcoming conferences and symposia in aging research. Click any event to see its dates, location, and days remaining."
        count={`${UPCOMING_CONFERENCES.length} upcoming`}
      />

      <ul className="mt-10 space-y-6">
        {sorted.map((c) => (
          <li
            key={c.slug}
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 hover:border-amber-500/60 transition-colors"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-display text-2xl tracking-tight">
                  {c.name}
                </h3>
                <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {c.city}, {c.country} · {fmtDate(c.startDate)} – {fmtDate(c.endDate)}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <Countdown iso={c.startDate} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
