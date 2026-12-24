import { ChapterHeader, Section } from "../MethodologyNav";

export const metadata = {
  title: "Methodology — Ranking",
  description:
    "How Geront ranks aging researchers. Three views (5-year, lifetime, this year), country rank, formula, special-case rules, and shipping status.",
};

export default function Page() {
  return (
    <>
      <ChapterHeader
        number="Chapter 2"
        title="Ranking researchers"
        subtitle="How contribution to the aging field is scored."
      />

      <div className="mt-10 space-y-12">
            <Section id="rank-overview" heading="What we&rsquo;re trying to measure">
              <p>
                A number that approximates a researcher&rsquo;s{" "}
                <em>contribution to aging biology</em> — not raw productivity, not
                overall citation count. Papers outside the aging scope don&rsquo;t
                count, whichever journal they appeared in.
              </p>
              <p className="mt-3">
                The target use case is &ldquo;who shaped a topic,&rdquo; not
                &ldquo;who publishes most.&rdquo; A PI with 500 lifetime papers of
                which 20 are on aging ranks on the 20, not the 500.
              </p>
            </Section>

            <Section id="rank-scope" heading="Scope — which papers count">
              <p>A paper qualifies as aging-related if it meets any of:</p>
              <ul className="mt-3 ml-5 list-disc space-y-1">
                <li>
                  Published in one of the 13 dedicated aging journals (see{" "}
                  <a
                    href="/methodology/selection#researchers"
                    className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    Chapter 1
                  </a>
                  ).
                </li>
                <li>OpenAlex-tagged with one of the seven aging topics in the topic crawl.</li>
                <li>
                  Explicit aging-related MeSH term (aging, cellular senescence,
                  longevity, etc.) — via PubMed enrichment,{" "}
                  <span className="italic">not yet implemented</span>.
                </li>
              </ul>
            </Section>

            <Section id="rank-views" heading="Three views: Lifetime, 5-Year, 2025">
              <p>
                The same researcher looks different depending on the window.{" "}
                <code className="font-mono text-[13px]">/rank</code> exposes three
                time windows plus an In Memoriam tab:
              </p>
              <ul className="mt-3 ml-5 list-disc space-y-2">
                <li>
                  <span className="font-medium">Lifetime</span> — all aging-scoped
                  papers across the researcher&rsquo;s career. Default view.
                  Scored by the v1 proxy (<code className="font-mono text-[12px]">citedBy × agingPaperCount / pubCount</code>).
                  Favors long-established PIs with substantial citation footprints.
                </li>
                <li>
                  <span className="font-medium">5-Year (2021–2025)</span> — sum
                  of citations on aging-scoped papers published in the last five
                  completed years. Different top of the list than lifetime —
                  long-careered researchers who have slowed drop; currently-active
                  PIs rise.
                </li>
                <li>
                  <span className="font-medium">2025</span> — sum of citations on
                  aging-scoped papers published in 2025 (the most recent completed
                  year). Noisier than the 5-year view because 2025 papers have had
                  less time to accumulate citations. Use for recent activity, not
                  for durable impact. Will become the &ldquo;2026&rdquo; view once
                  2026 has completed.
                </li>
                <li>
                  <span className="font-medium">In Memoriam</span> — deceased
                  researchers ranked by lifetime score at the time their death
                  was verified.
                </li>
              </ul>
            </Section>

            <Section id="rank-alive" heading="Alive-only default + In Memoriam">
              <p>
                The default ranking shows alive researchers only. Deceased researchers
                are listed separately on an <em>In Memoriam</em> view with their
                final rank frozen at the time their death was verified.
              </p>
              <p className="mt-3">
                Rationale: most use cases (talent scouting, collaboration, current
                field survey) want living contributors. Historical giants deserve
                their own view, not to be filtered out of the field&rsquo;s memory.
              </p>
              <p className="mt-3">
                <strong>Data honesty:</strong> the{" "}
                <code className="font-mono text-[13px]">deceased</code> flag is set
                conservatively — only when a death date is verified against an
                authoritative source. At the time of writing, 11 researchers are
                flagged deceased out of an estimated 100&ndash;200 who have passed
                away in the corpus. Some deceased researchers will therefore appear
                in alive-only rankings until the verification pipeline catches up.
                See{" "}
                <a
                  href="/methodology/selection#limitations"
                  className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  Chapter 1 § Known limitations
                </a>
                .
              </p>
            </Section>

            <Section id="rank-country" heading="Country rank">
              <p>
                Each researcher also carries a <em>country rank</em> — their
                position within their own country, computed by filtering the global
                ranking to that country and reindexing from 1.
              </p>
              <p className="mt-3">
                No separate scoring: the global formula is applied, then the
                country-filtered slice is re-ranked. &ldquo;Top aging researcher in
                Germany&rdquo; is derived from the same number as &ldquo;Top aging
                researcher globally.&rdquo;
              </p>
            </Section>

            <Section id="rank-arrows" heading="Year-over-year rank change">
              <p>
                Each researcher in the top 500 carries a rank-change indicator
                computed against the previous year&rsquo;s snapshot:
              </p>
              <ul className="mt-3 ml-5 list-disc space-y-1">
                <li>
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                    <span>▲</span> +N
                  </span>{" "}
                  — climbed N positions since last annual snapshot.
                </li>
                <li>
                  <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                    <span>▼</span> -N
                  </span>{" "}
                  — dropped N positions.
                </li>
                <li>
                  <span className="rounded border border-zinc-300 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:border-zinc-700 dark:text-zinc-400">
                    new
                  </span>{" "}
                  — first annual snapshot in which this researcher qualified.
                </li>
                <li>
                  <span className="text-zinc-400">—</span> — same rank as last year
                  (or outside the top-500 cohort where arrows are shown).
                </li>
              </ul>
              <p className="mt-3">
                Arrows are shown only in the <strong>5-year view</strong>, where
                paper aging genuinely shifts rankings. In the lifetime view, where
                ranks barely change year to year, arrows would be noise.
              </p>
              <p className="mt-3">
                The comparison cohort is frozen: a researcher climbs only if their
                score improved relative to <em>researchers who existed in both
                snapshots</em>. New entrants slot in without displacing anyone else&rsquo;s
                arrow.
              </p>
              <p className="mt-3">
                Snapshots are committed to git once per calendar year (planned:
                Dec 31 freeze).
              </p>
            </Section>

            <Section id="rank-formula" heading="The formula (target)">
              <p>
                Over aging-scoped papers only, with consortium-paper and co-first
                rules applied (below):
              </p>
              <pre className="mt-3 overflow-x-auto rounded border border-zinc-200 bg-zinc-50 p-4 font-mono text-[13px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
{`score = Σ position_weight(paper) × FWCI(paper)

position_weight:
  first / last / corresponding   1.0
  co-first (where PubMed <EqualContrib>
   present or explicit equal-contribution
   footnote parsed)               1.0 each
  middle                          0.3

FWCI(paper) = citations(paper) ÷ expected_citations(year, doc_type)

over: aging-scoped papers only, excluding predatory-journal publications`}
              </pre>
              <p className="mt-3">
                Why FWCI instead of raw citations × journal IF: IF and citations
                measure the same thing (IF <em>is</em> average citations) — using
                both double-counts well-cited papers in high-IF journals. FWCI
                normalizes citations against field and year expectations, removing
                both biases at once. DORA (signed by every major funder) explicitly
                discourages journal IF as a paper-level proxy.
              </p>
            </Section>

            <Section id="rank-v1" heading="v1 shipping formulas (live now)">
              <p>
                Three different formulas run under /rank, one per time window.
                None of them yet uses author position or journal IF — that comes
                with the v2 pipeline.
              </p>
              <pre className="mt-3 overflow-x-auto rounded border border-zinc-200 bg-zinc-50 p-4 font-mono text-[13px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
{`lifetime_score = citedBy × (agingPaperCount / pubCount)
  — "if a researcher's citations were distributed evenly across
     their papers, how many citations would the aging subset have
     attracted."

5y_score = Σ paper.citedBy
           where paper is aging-scoped AND 2021 ≤ paper.year ≤ 2025

2025_score = Σ paper.citedBy
             where paper is aging-scoped AND paper.year == 2025

aging-scoped = unique paper across journal crawl ∪ topic crawl
               (deduped by OpenAlex work ID; see Chapter 1).`}
              </pre>
              <p className="mt-3">Properties:</p>
              <ul className="mt-2 ml-5 list-disc space-y-1">
                <li>
                  Lifetime rewards both citation success and aging-research focus
                  share. 5-Year and 2025 reward absolute citation volume on recent
                  papers.
                </li>
                <li>
                  None use author position or journal IF (deliberately, per DORA).
                </li>
                <li>
                  The 5-Year and 2025 views pull per-paper <code className="font-mono text-[12px]">year</code> +{" "}
                  <code className="font-mono text-[12px]">citedBy</code> from the
                  pre-computed aging-works corpus (both crawls). No heavy query at
                  request time.
                </li>
                <li>
                  Will be replaced by the target formula above when the per-paper
                  position pipeline ships. Rankings will be versioned (v1 → v2)
                  so changes are visible.
                </li>
              </ul>
            </Section>

            <Section id="rank-rules" heading="Special-case rules">
              <p>Three cases that the simple formula handles incorrectly:</p>
              <dl className="mt-4 space-y-5">
                <div>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">
                    Consortium papers (&gt;50 authors)
                  </dt>
                  <dd className="mt-1">
                    Every author is weighted 0.3 (middle-author weight) regardless
                    of their listed position. The paper still counts toward their
                    output and h-index; it just doesn&rsquo;t give a position bonus
                    to anyone. Prevents being 1-of-300 on a Nature paper from
                    dominating the score. Expected to affect ~3&ndash;5% of aging
                    papers (UK Biobank, GTEx, ITP, Dog Aging Project, ADNI).
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">
                    Co-first authors
                  </dt>
                  <dd className="mt-1">
                    When the paper&rsquo;s metadata carries a co-first-author signal
                    (PubMed <code className="font-mono text-[12px]">&lt;EqualContrib&gt;</code>{" "}
                    or explicit footnote parsing), every co-first author is weighted
                    1.0, same as a single first author. When the signal is missing,
                    OpenAlex&rsquo;s single-first-author assignment is used and some
                    co-first authors will be mis-weighted as middle. Documented
                    limitation; the fix is per-paper PDF-footer parsing in a later
                    pipeline.
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">
                    Reviews vs research articles
                  </dt>
                  <dd className="mt-1">
                    Both count equally in the score. No weight penalty on reviews.
                    A separate <code className="font-mono text-[12px]">review_share</code>{" "}
                    column exposes the fraction of a researcher&rsquo;s papers that
                    are reviews so users can read the number in context.
                  </dd>
                </div>
              </dl>
            </Section>

            <Section id="rank-known-limits" heading="Known limitations">
              <ul className="ml-5 list-disc space-y-2">
                <li>
                  <span className="font-medium">v1 proxy is coarse.</span> It
                  doesn&rsquo;t weight by author position, journal, or publication
                  year. A postdoc first-authoring 5 landmark aging papers in Cell
                  can score lower than a middle-author on 50 aging papers. The v2
                  formula fixes this; the proxy is honest about not fixing it today.
                </li>
                <li>
                  <span className="font-medium">Deceased flag is incomplete.</span>{" "}
                  Only 11 researchers currently flagged. Some deceased researchers
                  will appear in &ldquo;alive&rdquo; rankings until the Wikidata
                  SPARQL verification pipeline catches up.
                </li>
                <li>
                  <span className="font-medium">Independence is not modelled.</span>{" "}
                  A postdoc with many first-author papers from a famous lab can
                  outrank an independent assistant professor at a mid-tier institute.
                  Not solved in v2; solved by exposing a <em>senior-author FWCI</em>{" "}
                  column separately once author-position data lands.
                </li>
                <li>
                  <span className="font-medium">
                    Predatory-journal exclusion list is pending.
                  </span>{" "}
                  Target: a maintained list (Beall-list derived + known cartel
                  journals). Required before the v2 pipeline ships, optional under
                  v1 because journal is not used.
                </li>
                <li>
                  <span className="font-medium">Featured tier only in v1.</span>{" "}
                  Extended-tier (177k) researchers are not ranked. They lack the
                  aggregate citation data that v1 relies on. Phase 2 enriches them;
                  ranking follows.
                </li>
                <li>
                  <span className="font-medium">
                    Rank-change arrows wait for a first snapshot.
                  </span>{" "}
                  No prior-year snapshot exists yet. The feature lights up once the
                  first annual freeze is committed.
                </li>
              </ul>
            </Section>

            <Section id="rank-status" heading="Status &amp; roadmap">
              <dl className="space-y-4">
                <div>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">Shipped (v1)</dt>
                  <dd className="mt-1 ml-5">
                    <ul className="list-disc space-y-1">
                      <li>Lifetime, 5-Year (2021–2025), 2025, and In Memoriam views.</li>
                      <li>Country filter and country rank per view.</li>
                      <li>CSV export of the currently filtered view.</li>
                      <li>
                        Lifetime proxy score (
                        <code className="font-mono text-[13px]">
                          citedBy × agingPaperCount / pubCount
                        </code>
                        ) plus per-paper citation sums for the time-windowed views.
                      </li>
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">Next (v2 pipeline)</dt>
                  <dd className="mt-1 ml-5">
                    <ul className="list-disc space-y-1">
                      <li>
                        Per-paper author position:{" "}
                        <code className="font-mono text-[13px]">
                          authorships[].author_position
                        </code>
                        , <code className="font-mono text-[13px]">is_corresponding</code>.
                      </li>
                      <li>FWCI expected-citation table by year × doc type.</li>
                      <li>Predatory-journal exclusion list.</li>
                      <li>Position-weighted scores (first / last / corresponding = 1.0; middle = 0.3; consortium carve-out).</li>
                    </ul>
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">Later</dt>
                  <dd className="mt-1 ml-5">
                    <ul className="list-disc space-y-1">
                      <li>First annual rank snapshot committed; rank-change arrows activate.</li>
                      <li>Wikidata SPARQL monthly for deceased verification.</li>
                      <li>Topic-filtered ranking (per-topic leaderboards).</li>
                      <li>Extended-tier ranking (Phase 2, after enrichment).</li>
                    </ul>
                  </dd>
                </div>
              </dl>
            </Section>
      </div>
    </>
  );
}
