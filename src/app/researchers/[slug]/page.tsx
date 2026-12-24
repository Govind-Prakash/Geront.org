import { createRequire } from "node:module";
import { notFound } from "next/navigation";
import Link from "next/link";
import { EntityHero } from "@/components/EntityHero";
import { RelatedList, type RelatedItem } from "@/components/RelatedList";
import { ExternalLinks } from "@/components/ExternalLinks";
import { Avatar } from "@/components/Avatar";
import { RESEARCHERS, type Researcher } from "@/data/researchers";
import { INSTITUTES } from "@/data/institutes";
import { LABS } from "@/data/labs";
import { TOPICS } from "@/data/topics";
import { getPublications } from "@/lib/publications";
import { PublicationsTabs, type Work } from "./PublicationsTabs";
import { CoResearchersList } from "./CoResearchersList";
import {
  findInstituteForResearcher,
  matchResearchersByAffiliation,
  sortByPubs,
} from "@/lib/matching";

// Extended tier is loaded LAZILY on first miss in featured. At build
// time we statically generate 18k featured pages — those don't need
// the 79MB extended file. Only runtime requests for extended slugs
// pay the one-off ~300ms parse + map construction, cached for the
// lifetime of the serverless container.
const extendedRequire = createRequire(import.meta.url);
let _extendedBySlug: Map<string, Researcher> | null = null;
function getExtendedBySlug(): Map<string, Researcher> {
  if (_extendedBySlug) return _extendedBySlug;
  const arr = extendedRequire(
    "../../../data/researchers-extended.json"
  ) as Researcher[];
  _extendedBySlug = new Map(arr.map((r) => [r.slug, r]));
  return _extendedBySlug;
}

// Pre-render only featured researchers at build time (~18k pages).
// Under Next.js 16 cacheComponents, unknown slugs are allowed by
// default and rendered dynamically — we don't need the old
// `dynamicParams = true` export (and it's rejected under cacheComponents).
export function generateStaticParams() {
  return RESEARCHERS.map((r) => ({ slug: r.slug }));
}

function lookupResearcher(slug: string): { r: Researcher; extended: boolean } | null {
  const featured = RESEARCHERS.find((x) => x.slug === slug);
  if (featured) return { r: featured, extended: false };
  const ext = getExtendedBySlug().get(slug);
  if (ext) return { r: ext, extended: true };
  return null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hit = lookupResearcher(slug);
  if (!hit) return { title: "Researcher" };
  const { r, extended } = hit;
  const meta: {
    title: string;
    description: string;
    robots?: { index: boolean; follow: boolean };
  } = {
    title: r.name,
    description: `${r.name} — ${r.focus}. ${r.affiliation ?? r.country}. Aging research profile on Geront.`,
  };
  if (extended) meta.robots = { index: false, follow: false };
  return meta;
}

export default async function Page({ params }: PageProps<"/researchers/[slug]">) {
  const { slug } = await params;
  const hit = lookupResearcher(slug);
  if (!hit) notFound();
  const { r: researcher, extended: isExtended } = hit;

  // Extended-tier records: minimal profile, no bio/publications/aside —
  // we only have name + country + citations + affiliation + openAlexId.
  // Branch early so we don't do expensive lookups we won't use.
  if (isExtended) {
    return renderExtendedProfile(researcher);
  }

  const pubEntry = getPublications(researcher.slug);
  const topCited = pubEntry?.works ?? [];
  const agingWorks = pubEntry?.agingWorks ?? [];
  const agingTotal = pubEntry?.agingTotal ?? agingWorks.length;

  // Find institute match
  const institute = findInstituteForResearcher(researcher, INSTITUTES);

  // Find lab (matched by PI name — multi-PI labs use "A / B" so split)
  const leadsLab = LABS.find((l) => {
    const pis = l.pi.split("/").map((p) => p.trim().toLowerCase());
    return pis.includes(researcher.name.toLowerCase());
  });

  // Find topics researcher is tagged with
  const matchedTopics = TOPICS.filter((t) => {
    const synonyms = [t.name.toLowerCase()];
    return synonyms.some((s) => researcher.focus.toLowerCase().includes(s));
  });

  // Co-researchers: intersection of OpenAlex current affiliations
  // (last_known_institutions). Two researchers who share ANY current
  // institution are co-researchers. Handles joint appointments like
  // Mark Mattson (Johns Hopkins + NIA) who used to show up under only
  // one of his two labs under the single-institutionId scheme.
  const myInstitutions = new Set(
    researcher.institutionIds?.length
      ? researcher.institutionIds
      : researcher.institutionId
      ? [researcher.institutionId]
      : []
  );
  const coResearchersAll =
    myInstitutions.size > 0
      ? sortByPubs(
          RESEARCHERS.filter((r) => {
            if (r.slug === researcher.slug) return false;
            const theirIds = r.institutionIds?.length
              ? r.institutionIds
              : r.institutionId
              ? [r.institutionId]
              : [];
            return theirIds.some((id) => myInstitutions.has(id));
          })
        )
      : institute
      ? sortByPubs(matchResearchersByAffiliation(institute, RESEARCHERS)).filter(
          (r) => r.slug !== researcher.slug
        )
      : [];

  const externalLinks = [
    ...(researcher.website
      ? [{ label: "Lab website", href: researcher.website }]
      : []),
    {
      label: "Google Scholar",
      href: `https://scholar.google.com/scholar?q=${encodeURIComponent(researcher.name)}`,
    },
    ...(researcher.orcid
      ? [{ label: "ORCID", href: `https://orcid.org/${researcher.orcid}` }]
      : []),
    ...(researcher.openAlexId
      ? [{ label: "OpenAlex", href: `https://openalex.org/${researcher.openAlexId}` }]
      : []),
    {
      label: "PubMed",
      href: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(researcher.name)}`,
    },
    ...(researcher.twitter
      ? [{ label: "Twitter / X", href: `https://x.com/${researcher.twitter}` }]
      : []),
    ...(researcher.linkedin
      ? [{ label: "LinkedIn", href: researcher.linkedin }]
      : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      {researcher.deceased && (
        <div className="mb-6 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-3 text-sm">
          <span className="font-medium text-zinc-900 dark:text-zinc-100">In memoriam</span>
          <span className="text-zinc-600 dark:text-zinc-400">
            {researcher.deathDate ? ` — passed away ${new Date(researcher.deathDate).toLocaleDateString("en", { month: "long", day: "numeric", year: "numeric" })}` : ""}
            {researcher.deathSource ? (
              <>
                {" · "}
                <a
                  href={researcher.deathSource}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  source
                </a>
              </>
            ) : null}
          </span>
        </div>
      )}
      <EntityHero
        eyebrow={researcher.deceased ? "Researcher · People · In memoriam" : "Researcher · People"}
        title={researcher.name}
        subtitle={[
          researcher.institutionNames && researcher.institutionNames.length > 0
            ? researcher.institutionNames.slice(0, 3).join(" · ")
            : researcher.affiliation,
          researcher.country,
        ]
          .filter(Boolean)
          .join(" · ")}
        avatar={<Avatar name={researcher.name} photo={researcher.photo} size={88} />}
        stats={[
          ...(typeof researcher.totalWorks === "number"
            ? [{ label: "Publications", value: researcher.totalWorks.toLocaleString() }]
            : typeof researcher.pubCount === "number"
            ? [{ label: "Aging publications", value: researcher.pubCount.toLocaleString() }]
            : []),
          ...(typeof researcher.citedBy === "number"
            ? [{ label: "Citations", value: researcher.citedBy.toLocaleString() }]
            : []),
          { label: "Focus", value: <span className="text-base font-normal">{researcher.focus}</span> },
          { label: "Model", value: <span className="text-base font-normal">{researcher.model}</span> },
        ]}
      >
        <div className="flex flex-col gap-4">
          {matchedTopics.length > 0 && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 mb-2">
                Topics
              </div>
              <div className="flex flex-wrap gap-2">
                {matchedTopics.map((t) => (
                  <Link
                    key={t.slug}
                    href={`/topics/${t.slug}`}
                    className="inline-flex items-center rounded-md bg-rose-100 dark:bg-rose-900/40 px-2.5 py-1 text-xs text-rose-700 dark:text-rose-300 hover:bg-rose-200 dark:hover:bg-rose-900/60"
                  >
                    {t.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {researcher.orcid && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 mb-1">
                ORCID
              </div>
              <a
                href={`https://orcid.org/${researcher.orcid}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-sm text-zinc-800 dark:text-zinc-200 underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                {researcher.orcid}
              </a>
            </div>
          )}
          <ExternalLinks links={externalLinks} />
        </div>
      </EntityHero>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_280px]">
        <div className="space-y-10">
          {researcher.bio && (
            <div>
              <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3 flex items-center gap-2">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                About
              </h2>
              <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
                {researcher.bio}
              </p>
              {researcher.bioSource && (
                <p className="mt-3 text-[11px] text-zinc-500">
                  Bio:{" "}
                  <a
                    href={`https://${researcher.bioSource}/people/${researcher.slug}/`}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {researcher.bioSource}
                  </a>
                  {" "}·{" "}
                  <a
                    href="https://creativecommons.org/licenses/by/4.0/"
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    CC BY 4.0
                  </a>
                </p>
              )}
            </div>
          )}
          <div>
            <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3 flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Publications
            </h2>
            <PublicationsTabs
              agingWorks={agingWorks as Work[]}
              agingTotal={agingTotal}
              topCited={topCited as Work[]}
              openAlexId={researcher.openAlexId ?? null}
              totalWorks={researcher.totalWorks ?? null}
              researcherName={researcher.name}
            />
          </div>
        </div>

        <aside className="space-y-6">
          {leadsLab && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 mb-2">
                Leads research group
              </div>
              <Link
                href="/labs"
                className="block rounded-lg border border-zinc-200 dark:border-zinc-800 px-4 py-3 hover:border-emerald-500/60"
              >
                <div className="font-medium text-sm">{leadsLab.name}</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  {leadsLab.institute} · {leadsLab.country}
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  {leadsLab.focus}
                </div>
              </Link>
            </div>
          )}

          {institute && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 mb-2">
                Institute (matched)
              </div>
              <Link
                href={`/institutes/${institute.slug}`}
                className="block rounded-lg border border-zinc-200 dark:border-zinc-800 px-4 py-3 hover:border-emerald-500/60"
              >
                <div className="font-medium text-sm">{institute.name}</div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  {institute.city}, {institute.country}
                </div>
              </Link>
            </div>
          )}

          <CoResearchersList
            items={coResearchersAll.map((r) => ({
              slug: r.slug,
              name: r.name,
              focus: r.focus,
            }))}
            totalCount={coResearchersAll.length}
            instituteHref={institute ? `/institutes/${institute.slug}` : undefined}
            instituteName={
              institute ? institute.name : researcher.institutionName
            }
            emptyNote={
              researcher.institutionId || institute
                ? "No other matched researchers at this institute in the curated set yet."
                : "No institute matched — co-researchers come online once affiliation is detected."
            }
          />
        </aside>
      </div>

      <div className="mt-16 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-500">
        <Link href="/researchers" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          ← All researchers
        </Link>
      </div>
    </div>
  );
}

// Extended-tier profiles: minimal, honest about what we have. No bio,
// no publications list, no co-researchers — we never curated this record.
// External links (especially OpenAlex) are the useful payload.
function renderExtendedProfile(researcher: Researcher) {
  const externalLinks = [
    {
      label: "Google Scholar",
      href: `https://scholar.google.com/scholar?q=${encodeURIComponent(researcher.name)}`,
    },
    ...(researcher.orcid
      ? [{ label: "ORCID", href: `https://orcid.org/${researcher.orcid}` }]
      : []),
    ...(researcher.openAlexId
      ? [{ label: "OpenAlex", href: `https://openalex.org/${researcher.openAlexId}` }]
      : []),
    {
      label: "PubMed",
      href: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(researcher.name)}`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <EntityHero
        eyebrow="Researcher · Extended tier"
        title={researcher.name}
        subtitle={[researcher.affiliation, researcher.country].filter(Boolean).join(" · ")}
        avatar={<Avatar name={researcher.name} size={88} />}
        stats={[
          ...(typeof researcher.pubCount === "number"
            ? [{ label: "Aging publications", value: researcher.pubCount.toLocaleString() }]
            : []),
          ...(typeof researcher.citedBy === "number"
            ? [{ label: "Citations", value: researcher.citedBy.toLocaleString() }]
            : []),
          ...(researcher.focusTopicLabel
            ? [{
                label: "Primary topic",
                value: <span className="text-base font-normal">{researcher.focusTopicLabel}</span>,
              }]
            : []),
        ]}
      >
        <div className="flex flex-col gap-4">
          {researcher.orcid && (
            <div>
              <div className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500 mb-1">
                ORCID
              </div>
              <a
                href={`https://orcid.org/${researcher.orcid}`}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-sm text-zinc-800 dark:text-zinc-200 underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                {researcher.orcid}
              </a>
            </div>
          )}
          <ExternalLinks links={externalLinks} />
        </div>
      </EntityHero>

      <div className="mt-10 max-w-2xl rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-4 text-sm text-zinc-600 dark:text-zinc-400">
        <p className="font-medium text-zinc-900 dark:text-zinc-100 mb-1">
          Extended-tier profile
        </p>
        <p>
          This researcher was auto-discovered via OpenAlex&rsquo;s aging-topic
          crawl but hasn&rsquo;t been manually curated. The fields above come
          directly from OpenAlex; we haven&rsquo;t added a bio, verified an
          institutional affiliation, or compiled a publications list.{" "}
          <Link
            href="/methodology/selection#tiers"
            className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            How tiers work →
          </Link>
        </p>
      </div>

      <div className="mt-16 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-sm text-zinc-500">
        <Link href="/researchers/all" className="hover:text-zinc-900 dark:hover:text-zinc-100">
          ← Full researcher corpus
        </Link>
      </div>
    </div>
  );
}
