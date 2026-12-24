import { ChapterHeader, Section } from "../MethodologyNav";

export const metadata = {
  title: "Methodology — Jobs",
  description:
    "How Geront's /jobs page is aggregated, which sources work vs which are blocked, and the honest path forward for PhDs, postdocs, and PI linking.",
};

export default function Page() {
  return (
    <>
      <ChapterHeader
        number="Chapter 3"
        title="Jobs — sources, filters, and the academic-source reality"
        subtitle="How /jobs is aggregated and what we deliberately haven't built."
      />

      <div className="mt-10 space-y-12">
        <Section id="jobs-current" heading="What&rsquo;s live today">
          <p>
            <code className="font-mono text-[13px]">/jobs</code> pulls from four
            longevity biotech ATS feeds through public APIs:
          </p>
          <ul className="mt-3 ml-5 list-disc space-y-1">
            <li>
              <span className="font-medium">Greenhouse</span>: Altos Labs, Calico
              Life Sciences, NewLimit
            </li>
            <li>
              <span className="font-medium">Lever</span>: Retro Biosciences
            </li>
          </ul>
          <p className="mt-3">
            ~70 open positions typically. All industry-side — Scientist, Senior
            Scientist, Director, Engineering, plus a few Postdoc fellowships and
            an Internship cohort at Calico. Click a listing to apply on the
            company&rsquo;s own page; we do not re-host applications.
          </p>
          <p className="mt-3">
            Pipeline lives at{" "}
            <code className="font-mono text-[13px]">scripts/fetch-jobs.mjs</code>.
            Weekly cron planned; manual refresh today.
          </p>
        </Section>

        <Section id="jobs-classifier" heading="Career-stage classifier">
          <p>
            Each job is tagged with a career stage derived from its title via
            regex rules, applied in order (first match wins):
          </p>
          <pre className="mt-3 overflow-x-auto rounded border border-zinc-200 bg-zinc-50 p-4 font-mono text-[12px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
{`intern              ← /\\bintern\\b|internship/
phd                 ← /\\bph\\.?d\\b|doctoral candidate|doctoral program/
postdoc             ← /postdoc|post-doc|postdoctoral/
research-associate  ← /research associate|lab associate/
technician          ← /technician|technologist|animal care/
senior-scientist    ← /principal scientist|staff scientist|senior scientist|
                        principal investigator|group lead/
director            ← /director|head of|vp\\b|vice president|executive|chief|cto|ceo/
engineering         ← /engineer|software|cloud platform|ml research/
scientist           ← /scientist|researcher/   (plain, no seniority marker)
operations          ← /manager|operations|regulatory|clinical trial|analyst|
                        coordinator|specialist|marketing|affairs/
other               ← everything else`}
          </pre>
          <p className="mt-3">
            Conscious choice to rely on title keywords over LLM classification:
            cheap, deterministic, inspectable. False positives are rare in
            biotech titles because they&rsquo;re uniformly formal. Will
            re-evaluate when academic sources bring in less-structured titles.
          </p>
        </Section>

        <Section id="jobs-filters" heading="Search and filters">
          <p>Modeled on Euraxess&rsquo;s browse surface:</p>
          <ul className="mt-3 ml-5 list-disc space-y-1">
            <li>
              <span className="font-medium">Search</span> — token match across
              title, company, department, location, summary (diacritic-insensitive).
            </li>
            <li>
              <span className="font-medium">Posted window</span> — radio: any /
              7d / 30d / 90d.
            </li>
            <li>
              <span className="font-medium">Career stage</span> — multi-select
              checkboxes, counts shown per type.
            </li>
            <li>
              <span className="font-medium">Company</span> — multi-select
              checkboxes, counts shown.
            </li>
            <li>
              <span className="font-medium">Location</span> — Remote-only toggle.
            </li>
          </ul>
        </Section>

        <Section id="jobs-freshness" heading="Freshness and re-sync">
          <p>
            Each listing shows a relative-time label (&ldquo;today&rdquo;,
            &ldquo;5 days ago&rdquo;, &ldquo;2 months ago&rdquo;). Jobs vanish
            from <code className="font-mono text-[13px]">/jobs</code> when they
            disappear from the source ATS — the next crawl drops them. No
            independent &ldquo;closed&rdquo; detection.
          </p>
          <p className="mt-3">
            Target refresh cadence: weekly (via GitHub Action, not yet scheduled).
            For now, <code className="font-mono text-[13px]">node scripts/fetch-jobs.mjs</code>{" "}
            runs on demand and rewrites{" "}
            <code className="font-mono text-[13px]">src/data/jobs.json</code>.
          </p>
        </Section>

        <Section id="jobs-academic-reality" heading="Academic sources: what works, what doesn't">
          <p>
            Expanding to academic jobs (PhDs, postdocs, faculty positions) was
            the planned next step. A full survey of academic job-aggregator
            endpoints produced this (2026-12):
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-zinc-200 text-[11px] uppercase tracking-[0.1em] text-zinc-500 dark:border-zinc-800">
                <tr>
                  <th className="py-2 pr-4 font-medium text-left">Source</th>
                  <th className="py-2 pr-4 font-medium text-left">Status</th>
                  <th className="py-2 font-medium text-left">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-900">
                <tr>
                  <td className="py-2 pr-4 font-medium">Science Careers RSS</td>
                  <td className="py-2 pr-4 text-emerald-700 dark:text-emerald-400">Works</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">
                    20 general-science items per feed; needs aging keyword filter; ~1&ndash;3 aging-relevant / week
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Euraxess</td>
                  <td className="py-2 pr-4 text-rose-700 dark:text-rose-400">Blocked</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">Cloudflare returns HTTP 403; API v2 doesn&rsquo;t exist</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Nature Careers RSS</td>
                  <td className="py-2 pr-4 text-rose-700 dark:text-rose-400">Deprecated</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">No public RSS endpoint; HTML returns no feed items</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">jobs.ac.uk RSS</td>
                  <td className="py-2 pr-4 text-rose-700 dark:text-rose-400">Blocked</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">All RSS URL patterns return HTTP 404</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">NIH Jobs</td>
                  <td className="py-2 pr-4 text-rose-700 dark:text-rose-400">Blocked</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">HTTP 403</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">AcademicPositions / Chronicle HE / ResearchGate / Inomics</td>
                  <td className="py-2 pr-4 text-rose-700 dark:text-rose-400">Blocked</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">HTTP 403 or no RSS</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Buck / NIH / Max Planck / UCL etc. institute pages</td>
                  <td className="py-2 pr-4 text-rose-700 dark:text-rose-400">HTML only</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">Custom HTML per institute; no feeds; maintenance cost per site is high</td>
                </tr>
                <tr>
                  <td className="py-2 pr-4 font-medium">Academic ATS probing (30+ slugs tried)</td>
                  <td className="py-2 pr-4 text-rose-700 dark:text-rose-400">No matches</td>
                  <td className="py-2 text-zinc-600 dark:text-zinc-400">Universities use Workday / PageUp, not Greenhouse / Lever</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4">
            <span className="font-medium">
              The honest state: academic job aggregation via API/RSS has largely
              died between 2020 and 2024.
            </span>{" "}
            Aggregators moved to React SPAs behind anti-bot protection or
            paid-listing business models. The last practical RSS feeds
            (Nature, Euraxess, jobs.ac.uk) were deprecated or locked down in
            that window.
          </p>
        </Section>

        <Section id="jobs-path-d" heading="Planned Path D (curated + feed)">
          <p>
            Four honest options were considered for expanding beyond biotech:
          </p>
          <ol className="mt-3 ml-5 list-decimal space-y-2">
            <li>
              <span className="font-medium">A &mdash; Science Careers only.</span>{" "}
              Legal, trivial payoff (1&ndash;3 aging jobs / week).
            </li>
            <li>
              <span className="font-medium">
                B &mdash; Fight the blocks (Playwright on Euraxess / Nature).
              </span>{" "}
              Infrastructure burden, fragility, and crosses the line we drew
              about not scraping hostile sites.
            </li>
            <li>
              <span className="font-medium">
                C &mdash; Hand-curated academic openings only.
              </span>{" "}
              Quality over quantity, zero scraping, but no automation.
            </li>
            <li>
              <span className="font-medium">
                D &mdash; Science Careers RSS + hand-curated top openings.
              </span>{" "}
              Picked. Automate what works, curate where it matters, enable PI
              linking in the curated section.
            </li>
          </ol>
          <p className="mt-3">
            Status: paused. Awaiting prioritization vs other Phase-1 work. When
            resumed, the implementation is:
          </p>
          <ul className="mt-2 ml-5 list-disc space-y-1">
            <li>
              Add Science Careers RSS to{" "}
              <code className="font-mono text-[13px]">fetch-jobs.mjs</code>,
              filter titles + descriptions for aging keywords.
            </li>
            <li>
              Create{" "}
              <code className="font-mono text-[13px]">
                src/data/academic-jobs.json
              </code>{" "}
              as a hand-curated file, same schema as fetched jobs, plus
              optional <code className="font-mono text-[13px]">piSlug</code>{" "}
              field.
            </li>
            <li>
              Expand <code className="font-mono text-[13px]">JobsExplorer</code>{" "}
              to merge both feeds, add a &ldquo;source&rdquo; badge per listing
              (Science Careers / Curated / Greenhouse / Lever).
            </li>
            <li>
              Hand-curated entries carry{" "}
              <code className="font-mono text-[13px]">expiresAt</code>{" "}
              date; auto-hidden after that.
            </li>
          </ul>
        </Section>

        <Section id="jobs-pi-linking" heading="PI linking — the design">
          <p>
            PI linking only makes sense for academic jobs. Industry postings are
            team-level, not lab-level &mdash; &ldquo;Join Calico&rsquo;s
            Metabolism Platform&rdquo; has no single PI to link to.
          </p>
          <p className="mt-3">
            Three matching options were considered:
          </p>
          <ul className="mt-3 ml-5 list-disc space-y-2">
            <li>
              <span className="font-medium">Strict</span> &mdash; link only when
              full name <em>and</em> institution both match a researcher record.
              Lowest false-positive rate; many legitimate matches missed when
              job description omits affiliation.
            </li>
            <li>
              <span className="font-medium">Loose</span> &mdash; link when full
              name alone matches. Will connect wrong &ldquo;John Smith&rdquo;
              to the wrong lab regularly. Not acceptable for a reference site.
            </li>
            <li>
              <span className="font-medium">
                Manual slug on curator-added entries
              </span>{" "}
              &mdash; curator enters{" "}
              <code className="font-mono text-[13px]">piSlug</code> field.
              Zero false positives. Picked.
            </li>
          </ul>
          <p className="mt-3">
            Scoped to Path D&rsquo;s curated section only. Science Careers
            feed jobs get no PI linking in v1.
          </p>
        </Section>

        <Section id="jobs-never" heading="What we never scrape">
          <p>
            Line in the sand. Three sources we will not touch regardless of
            technical feasibility:
          </p>
          <ul className="mt-3 ml-5 list-disc space-y-2">
            <li>
              <span className="font-medium">FindAPhD</span> and FindAPostDoc.
              Commercial. Monetization depends on paid listings. ToS explicitly
              forbids automated access. Scraping is stealing their product.
            </li>
            <li>
              <span className="font-medium">LinkedIn</span>. Litigated against
              scrapers (hiQ v. LinkedIn). Will block IP ranges. ToS prohibits.
            </li>
            <li>
              <span className="font-medium">Indeed</span>. ToS forbids;
              actively blocks.
            </li>
          </ul>
          <p className="mt-3">
            Also: Euraxess serves 403s under Cloudflare protection. Even if we
            could route around it, the signal is clear &mdash; they don&rsquo;t
            want automated consumption. Respect it.
          </p>
        </Section>

        <Section id="jobs-status" heading="Status &amp; roadmap">
          <dl className="space-y-4">
            <div>
              <dt className="font-medium text-zinc-900 dark:text-zinc-100">Shipped</dt>
              <dd className="mt-1 ml-5">
                <ul className="list-disc space-y-1">
                  <li>Four biotech ATS feeds (Altos, Calico, NewLimit, Retro).</li>
                  <li>Career-stage classifier with 11 categories.</li>
                  <li>Search + filters (posted window, career stage, company, remote).</li>
                  <li>Per-listing freshness and source badges.</li>
                </ul>
              </dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-900 dark:text-zinc-100">Next (when prioritized)</dt>
              <dd className="mt-1 ml-5">
                <ul className="list-disc space-y-1">
                  <li>Science Careers RSS, aging-keyword filtered.</li>
                  <li>
                    Hand-curated{" "}
                    <code className="font-mono text-[13px]">
                      src/data/academic-jobs.json
                    </code>{" "}
                    with PI linking via{" "}
                    <code className="font-mono text-[13px]">piSlug</code>.
                  </li>
                  <li>Weekly refresh via GitHub Action.</li>
                  <li>Expand biotech ATS coverage (BioAge, Loyal, Rejuvenate Bio, Insilico, etc. — currently not on probed slugs).</li>
                </ul>
              </dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-900 dark:text-zinc-100">Not planned</dt>
              <dd className="mt-1 ml-5">
                <ul className="list-disc space-y-1">
                  <li>Scraping FindAPhD / LinkedIn / Indeed. Line in the sand.</li>
                  <li>Playwright-driven Euraxess scraping. Signal is clear.</li>
                  <li>Job alerts / email subscriptions. Different product.</li>
                </ul>
              </dd>
            </div>
          </dl>
        </Section>
      </div>
    </>
  );
}
