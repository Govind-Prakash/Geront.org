import { notFound } from "next/navigation";
import Link from "next/link";
import { EntityHero } from "@/components/EntityHero";
import { RelatedList, type RelatedItem } from "@/components/RelatedList";
import { MiniMap } from "@/components/MiniMap";
import { INSTITUTES } from "@/data/institutes";
import { RESEARCHERS } from "@/data/researchers";
import { LABS } from "@/data/labs";
import { UPCOMING_CONFERENCES } from "@/data/conferences";
import {
  matchResearchersByAffiliation,
  matchLabsByInstitute,
  sortByPubs,
  topN,
} from "@/lib/matching";

export function generateStaticParams() {
  return INSTITUTES.map((i) => ({ slug: i.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const inst = INSTITUTES.find((i) => i.slug === params.slug);
  if (!inst) return { title: "Institute" };
  return {
    title: inst.name,
    description: `${inst.name} — ${inst.city}, ${inst.country}. Affiliated researchers, labs, and programs in aging research.`,
  };
}

const TOP_N = 20;

export default async function Page({ params }: PageProps<"/institutes/[slug]">) {
  const { slug } = await params;
  const institute = INSTITUTES.find((i) => i.slug === slug);
  if (!institute) notFound();

  const researchers = sortByPubs(matchResearchersByAffiliation(institute, RESEARCHERS));
  const labs = matchLabsByInstitute(institute, LABS);
  const conferences = UPCOMING_CONFERENCES.filter(
    (c) => c.city.toLowerCase() === institute.city.toLowerCase()
  );

  const researchersTop = topN(researchers, TOP_N);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <EntityHero
        eyebrow="Institute · People"
        title={institute.name}
        subtitle={`${institute.city}, ${institute.country}`}
        stats={[
          { label: "Researchers matched", value: researchers.length },
          { label: "Labs", value: labs.length },
          { label: "Upcoming events here", value: conferences.length },
        ]}
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-10">
          <RelatedList
            title="Affiliated researchers"
            category="people"
            items={researchersTop.map<RelatedItem>((r) => ({
              href: `/researchers/${r.slug}`,
              title: r.name,
              meta: [r.focus, r.pubCount ? `${r.pubCount} pubs` : null]
                .filter(Boolean)
                .join(" · "),
              badge: r.citedBy ? `${r.citedBy.toLocaleString()} cites` : undefined,
            }))}
            seeAllHref={`/researchers?institute=${encodeURIComponent(institute.name)}`}
            seeAllLabel={
              researchers.length > TOP_N
                ? `See all ${researchers.length} →`
                : "Open directory →"
            }
            emptyNote={`No researchers in the curated set are matched to ${institute.name} yet. Phase 1 OpenAlex ingestion will auto-affiliate thousands more researchers.`}
          />

          <RelatedList
            title="Labs here"
            category="people"
            items={labs.map<RelatedItem>((l) => ({
              title: l.name,
              meta: `PI · ${l.pi}`,
              badge: l.models.join(" · "),
            }))}
            emptyNote={`No labs in the curated set are tagged to ${institute.name} yet.`}
          />

          <RelatedList
            title="Upcoming conferences here"
            category="events"
            items={conferences.map<RelatedItem>((c) => ({
              title: c.name,
              meta: `${c.city}, ${c.country}`,
              badge: new Date(c.startDate).toLocaleDateString("en", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            }))}
            emptyNote="No upcoming conferences at this location in the current calendar."
          />
        </div>

        <aside className="space-y-6">
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 mb-2">
              Location
            </div>
            <MiniMap lat={institute.lat} lng={institute.lng} color="emerald" />
            <div className="mt-2 text-xs text-zinc-500 font-mono">
              {institute.lat.toFixed(2)}°, {institute.lng.toFixed(2)}°
            </div>
          </div>
        </aside>
      </div>

      <div className="mt-16 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-500">
        <Link href="/institutes" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          ← All institutes
        </Link>
      </div>
    </div>
  );
}
