import { notFound } from "next/navigation";
import Link from "next/link";
import { EntityHero } from "@/components/EntityHero";
import { RelatedList, type RelatedItem } from "@/components/RelatedList";
import { TOPICS } from "@/data/topics";
import { RESEARCHERS } from "@/data/researchers";
import { LABS } from "@/data/labs";
import { COMPANIES } from "@/data/companies";
import { TRIALS } from "@/data/trials";
import { CLOCKS } from "@/data/clocks";
import { DATASETS } from "@/data/datasets";
import {
  matchResearchersByTopic,
  matchLabsByTopic,
  matchCompaniesByTopic,
  matchTrialsByTopic,
  matchClocksByTopic,
  matchDatasetsByTopic,
  sortByPubs,
  topN,
} from "@/lib/matching";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const topic = TOPICS.find((t) => t.slug === params.slug);
  if (!topic) return { title: "Topic" };
  return {
    title: topic.name,
    description: `${topic.tagline} Geront research intelligence on ${topic.name.toLowerCase()} — key researchers, labs, trials, companies, clocks, and datasets.`,
  };
}

const TOP_N = 20;

export default async function Page({ params }: PageProps<"/topics/[slug]">) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();

  const researchers = sortByPubs(matchResearchersByTopic(RESEARCHERS, topic.slug, topic.name, topic.niche));
  const labs = matchLabsByTopic(LABS, topic.slug, topic.name);
  const companies = matchCompaniesByTopic(COMPANIES, topic.slug, topic.name);
  const trials = matchTrialsByTopic(TRIALS, topic.slug, topic.name);
  const clocks = matchClocksByTopic(CLOCKS, topic.slug, topic.name);
  const datasets = matchDatasetsByTopic(DATASETS, topic.slug, topic.name);

  const researcherSeeAll = topic.niche
    ? `/researchers?niche=${encodeURIComponent(topic.niche)}`
    : `/researchers?topic=${encodeURIComponent(topic.name)}`;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <EntityHero
        eyebrow="Topic · Discover"
        title={topic.name}
        subtitle={topic.tagline}
        description={topic.description}
        stats={[
          { label: "Researchers", value: researchers.length },
          { label: "Labs", value: labs.length },
          { label: "Companies", value: companies.length },
          { label: "Trials", value: trials.length },
          { label: "Clocks", value: clocks.length },
          { label: "Datasets", value: datasets.length },
        ]}
      >
        {topic.keyPeople.length > 0 && (
          <div>
            <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 mb-2">
              Key people (curated)
            </div>
            <div className="flex flex-wrap gap-2">
              {topic.keyPeople.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center rounded-md bg-zinc-100 dark:bg-zinc-900 px-2.5 py-1 text-xs text-zinc-800 dark:text-zinc-200"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
        )}
      </EntityHero>

      <div className="mt-12 space-y-12">
        <RelatedList
          title="Researchers"
          category="people"
          variant="grid"
          totalCount={researchers.length}
          items={topN(researchers, TOP_N).map<RelatedItem>((r) => ({
            href: `/researchers/${r.slug}`,
            title: r.name,
            meta: [r.institutionName || r.affiliation, r.country].filter(Boolean).join(" · "),
            badge: r.citedBy ? `${r.citedBy.toLocaleString()} cites` : undefined,
          }))}
          seeAllHref={researcherSeeAll}
          seeAllLabel={`See all ${researchers.length.toLocaleString()} →`}
        />

        <RelatedList
          title="Labs"
          category="people"
          variant="grid"
          totalCount={labs.length}
          items={topN(labs, TOP_N).map<RelatedItem>((l) => ({
            title: l.name,
            meta: `${l.pi} · ${l.institute}`,
          }))}
          seeAllHref="/labs"
          seeAllLabel="All labs →"
        />

        <RelatedList
          title="Companies"
          category="people"
          variant="grid"
          totalCount={companies.length}
          items={topN(companies, TOP_N).map<RelatedItem>((c) => ({
            href: c.url,
            title: c.name,
            meta: `${c.city} · ${c.focus}`,
            badge: c.stage,
          }))}
          seeAllHref="/companies"
          seeAllLabel="All companies →"
        />

        <RelatedList
          title="Clinical trials"
          category="data"
          variant="grid"
          totalCount={trials.length}
          items={topN(trials, TOP_N).map<RelatedItem>((t) => ({
            title: t.name,
            meta: t.intervention,
            badge: `Phase ${t.phase} · ${t.status}`,
          }))}
          seeAllHref="/trials"
          seeAllLabel="All trials →"
        />

        <RelatedList
          title="Aging clocks"
          category="data"
          variant="grid"
          totalCount={clocks.length}
          items={topN(clocks, TOP_N).map<RelatedItem>((c) => ({
            title: c.name,
            meta: `${c.authors} · ${c.year}`,
            badge: c.modality,
          }))}
          seeAllHref="/clocks"
          seeAllLabel="All clocks →"
        />

        <RelatedList
          title="Datasets"
          category="data"
          variant="grid"
          totalCount={datasets.length}
          items={topN(datasets, TOP_N).map<RelatedItem>((d) => ({
            href: d.url,
            title: d.name,
            meta: d.modality,
            badge: d.access,
          }))}
          seeAllHref="/data"
          seeAllLabel="All datasets →"
        />
      </div>

      <div className="mt-16 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-500">
        <Link href="/topics" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          ← All topics
        </Link>
      </div>
    </div>
  );
}
