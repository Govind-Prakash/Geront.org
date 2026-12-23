import { SectionHeader } from "@/components/SectionHeader";

export const metadata = {
  title: "Methodology",
  description:
    "How Geront chooses which researchers, labs, trials, and other records to include, and how researchers are ranked. Pipeline rules, filters, deliberate exclusions, and known gaps.",
};

type NavItem = { id: string; label: string };
type NavGroup = { title: string; items: NavItem[] };

const NAV: NavGroup[] = [
  {
    title: "Chapter 1 — Selection",
    items: [
      { id: "researchers", label: "Researchers — the algorithmic part" },
      { id: "tiers", label: "Featured vs Extended" },
      { id: "pi", label: "Who counts as a PI" },
      { id: "citations", label: "Citation counts" },
      { id: "exclusions", label: "What's deliberately left out" },
      { id: "other", label: "Everything else is hand-curated" },
      { id: "limitations", label: "Known limitations" },
      { id: "report", label: "See something wrong?" },
    ],
  },
  {
    title: "Chapter 2 — Ranking",
    items: [
      { id: "rank-overview", label: "What we're trying to measure" },
      { id: "rank-scope", label: "Scope — which papers count" },
      { id: "rank-views", label: "Three views: 5y, lifetime, this year" },
      { id: "rank-alive", label: "Alive-only default + In Memoriam" },
      { id: "rank-country", label: "Country rank" },
      { id: "rank-arrows", label: "Year-over-year rank change" },
      { id: "rank-formula", label: "The formula" },
      { id: "rank-v1", label: "v1 shipping formula (proxy)" },
      { id: "rank-rules", label: "Special-case rules" },
      { id: "rank-known-limits", label: "Known limitations" },
      { id: "rank-status", label: "Status & roadmap" },
    ],
  },
];

export default function Page() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <SectionHeader
        eyebrow="About"
        title="Methodology"
        description="How Geront chooses which researchers, labs, trials, and other records appear on the site, and how researchers are ranked. Rules, filters, deliberate exclusions, and known gaps."
        count="updated 2026-12"
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
        <Sidebar />
        <div className="min-w-0 space-y-16 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
          <ChapterOne />
          <ChapterTwo />
        </div>
      </div>
    </div>
  );
}

function Sidebar() {
  return (
    <aside className="lg:sticky lg:top-24 lg:self-start">
      <nav aria-label="Methodology sections" className="text-[13px]">
        {NAV.map((group) => (
          <div key={group.title} className="mb-6">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500 dark:text-zinc-400">
              {group.title}
            </div>
            <ul className="space-y-1.5 border-l border-zinc-200 dark:border-zinc-800">
              {group.items.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="block -ml-px border-l border-transparent pl-4 py-0.5 text-zinc-600 hover:border-emerald-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-emerald-400 dark:hover:text-zinc-100"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

function ChapterOne() {
  return (
    <div className="space-y-12">
      <ChapterHeader
        number="Chapter 1"
        title="Selecting researchers and everything else"
        subtitle="Which records get into the dataset, and why."
      />

      <Section id="researchers" heading="Researchers — the algorithmic part">
        <p>
          Researchers come from two OpenAlex pipelines that run against aging
          literature from 2015 onward.
        </p>
        <ol className="mt-4 ml-5 list-decimal space-y-2">
          <li>
            <span className="font-medium">Journal crawl.</span> Every author on
            every paper published in 13 dedicated aging journals (Aging Cell,
            Nature Aging, GeroScience, MoAD, Aging Albany, J Gerontology A/B,
            Ageing Research Reviews, Biogerontology, Rejuvenation Research,
            Experimental Gerontology, Lancet Healthy Longevity, Aging and
            Disease).
          </li>
          <li>
            <span className="font-medium">Topic crawl.</span> Every author on
            papers OpenAlex has tagged with one of seven aging topics:
            Model-organism aging, Telomeres &amp; senescence, Aging and
            gerontology research, Sirtuins &amp; resveratrol, Autophagy,
            Nutrition &amp; aging, Aging health &amp; disability.
          </li>
        </ol>
        <p className="mt-4">Each author is then filtered to drop obvious noise:</p>
        <ul className="mt-2 ml-5 list-disc space-y-1">
          <li>At least three aging-topic papers.</li>
          <li>Those papers span at least two distinct years.</li>
          <li>
            At least one paper carries a research-institution affiliation
            (filters out publisher staff and journalists).
          </li>
        </ul>
        <p className="mt-4">
          A researcher&rsquo;s{" "}
          <code className="font-mono text-[13px]">agingPaperCount</code> is the
          number of unique papers across <em>both</em> crawls combined — papers
          in the 13 dedicated aging journals plus aging-topic-tagged papers in
          general journals (Nature, Cell, PNAS, Nature Communications, Cell
          Reports, PLoS Genetics, etc.), deduped by OpenAlex work ID. Someone
          whose aging work appears mostly in general journals is counted as
          fairly as someone who publishes in Aging Cell.
        </p>
      </Section>

      <Section id="tiers" heading="Featured vs Extended">
        <p>Once an author passes the filters they land in one of two tiers.</p>
        <dl className="mt-4 space-y-4">
          <div>
            <dt className="font-medium text-zinc-900 dark:text-zinc-100">
              Featured ({"~"}18,000)
            </dt>
            <dd className="mt-1">
              Shown by default on{" "}
              <code className="font-mono text-[13px]">/researchers</code>, has
              a dedicated profile page. Criterion: at least five papers in a
              dedicated aging journal, or strong signal from the topic-based
              classifier. Includes most well-known PIs plus a long tail of
              productive aging-field authors.
            </dd>
          </div>
          <div>
            <dt className="font-medium text-zinc-900 dark:text-zinc-100">
              Extended ({"~"}177,000)
            </dt>
            <dd className="mt-1">
              Reachable only via{" "}
              <a
                href="/researchers/all"
                className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
              >
                /researchers/all
              </a>
              . No profile page. Everyone else who cleared the filters —
              single-paper contributors, postdocs, graduate students, clinical
              co-authors. Use the full-corpus search to confirm someone exists;
              don&rsquo;t expect curation.
            </dd>
          </div>
        </dl>
      </Section>

      <Section id="pi" heading="Who counts as a PI">
        <p>
          The <code className="font-mono text-[13px]">isPI</code> flag is set
          by one of three sources, recorded in{" "}
          <code className="font-mono text-[13px]">piPromotedBy</code>.
        </p>
        <ul className="mt-4 ml-5 list-disc space-y-2">
          <li>
            <span className="font-mono text-[13px]">geroind</span> — manually
            seeded from the geront.org curated list (21 researchers).
          </li>
          <li>
            <span className="font-mono text-[13px]">threshold</span> — career
            span of at least 8 years <em>and</em> last-author ratio on recent
            papers of at least 35% (1,702 researchers).
          </li>
          <li>
            <span className="font-mono text-[13px]">topic-discovery</span> —
            promoted via topic-crawl heuristics: large paper count, strong
            topic concentration, and institutional affiliation signal (30,610
            researchers).
          </li>
        </ul>
        <p className="mt-4">
          The toggle on{" "}
          <code className="font-mono text-[13px]">/researchers</code> filters
          to <code className="font-mono text-[13px]">isPI: true</code>. Default
          view shows <em>all</em> researchers so the toggle is an opt-in narrow.
        </p>
      </Section>

      <Section id="citations" heading="Citation counts">
        <p>
          Citation counts come from OpenAlex and are refreshed in bulk. Each
          researcher record carries a{" "}
          <code className="font-mono text-[13px]">lastCitationVerified</code>{" "}
          date stamped on the most recent refresh. Values can decrease between
          refreshes when OpenAlex merges duplicate author profiles or when
          papers are retracted; we treat current OpenAlex as the source of
          truth.
        </p>
      </Section>

      <Section id="exclusions" heading="What&rsquo;s deliberately left out">
        <p>Three OpenAlex topics were considered and explicitly rejected:</p>
        <ul className="mt-4 ml-5 list-disc space-y-2">
          <li>
            <span className="font-mono text-[13px]">T10009 Dementia</span> —
            338k papers, mostly clinical neurology. Molecular neurodegeneration
            researchers tend to also publish in aging journals and get caught
            by the journal crawl; pure clinical AD research doesn&rsquo;t.
          </li>
          <li>
            <span className="font-mono text-[13px]">
              T13695 Elder Care Social Issues
            </span>{" "}
            — 190k papers, mostly social-science policy work on aging
            populations, care homes, caregivers.
          </li>
          <li>
            <span className="font-mono text-[13px]">
              T10992 Forensic Anthropology
            </span>{" "}
            — age-estimation from skeletal remains. Unrelated to biological
            aging research.
          </li>
        </ul>
        <p className="mt-4">
          This is a scoping choice, not a quality judgement. Expanding to any
          of these would double or triple the corpus but dilute what
          &ldquo;aging researcher&rdquo; means on this site.
        </p>
      </Section>

      <Section id="other" heading="Everything else is hand-curated">
        <p>
          The algorithmic pipeline covers researchers. Every other category is
          maintained manually, with a source URL on each record where feasible.
        </p>
        <ul className="mt-4 ml-5 list-disc space-y-1">
          <li>
            <span className="font-medium">Institutes</span> — dedicated aging
            research centres identified through institutional websites.
          </li>
          <li>
            <span className="font-medium">Labs</span> — PI-led groups working
            on aging; most are linked to a corresponding researcher profile
            and an institute.
          </li>
          <li>
            <span className="font-medium">Companies</span> and{" "}
            <span className="font-medium">investors</span> — longevity biotech
            firms and the funds backing them, from public press releases, SEC
            filings, and company pages.
          </li>
          <li>
            <span className="font-medium">Clinical trials</span> — pulled from
            ClinicalTrials.gov via NCT ID, synced periodically with the
            registry.
          </li>
          <li>
            <span className="font-medium">
              Therapeutics, diagnostics, clocks, journals, datasets, funding,
              opportunities, conferences
            </span>{" "}
            — hand-curated from primary sources.
          </li>
        </ul>
      </Section>

      <Section id="limitations" heading="Known limitations">
        <ul className="ml-5 list-disc space-y-2">
          <li>
            Researchers who publish aging-relevant work exclusively in top-tier
            general journals (Nature, Cell, Science) without ever touching an
            aging journal or an aging-tagged topic may be missed.
          </li>
          <li>
            Industry scientists who don&rsquo;t publish academically are absent
            unless they also co-author with an academic PI.
          </li>
          <li>
            Non-English aging literature is under-represented. OpenAlex covers
            most international journals but regional journals in local
            languages carry less topic-tagging signal.
          </li>
          <li>
            Authorship disambiguation relies on OpenAlex. Common names are
            sometimes split across multiple profiles or merged incorrectly. If
            a profile looks wrong, the OpenAlex link on each researcher page
            is the place to confirm.
          </li>
          <li>
            The &ldquo;deceased&rdquo; flag is set only when a death date has
            been verified against a cited authoritative source (institutional
            obituary, journal in-memoriam, Wikipedia infobox). It is
            deliberately conservative.
          </li>
        </ul>
      </Section>

      <Section id="report" heading="See something wrong?">
        <p>
          Every record has a source URL where that&rsquo;s meaningful. If a
          researcher is missing, miscategorised, or deceased without the flag,
          open an issue on{" "}
          <a
            href="https://github.com/Govind-Prakash/Geront.org/issues"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-emerald-600 dark:hover:text-emerald-400"
          >
            GitHub
          </a>
          . Corrections ship through the same PR process as everything else;
          data lives in git for auditability.
        </p>
      </Section>
    </div>
  );
}

function ChapterTwo() {
  return (
    <div className="space-y-12">
      <ChapterHeader
        number="Chapter 2"
        title="Ranking researchers"
        subtitle="How contribution to the aging field is scored."
      />

      <div className="rounded-md border border-amber-300/60 bg-amber-50 p-4 text-[13px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
        <strong className="font-semibold">v1 is live, v2 is the target.</strong>{" "}
        The <code className="font-mono text-[12px]">/rank</code> page currently
        uses a <em>proxy</em> score computed from aggregate citation data (no
        per-paper enrichment yet). The target design described in this chapter
        is the state we&rsquo;re building towards. Formula is versioned so
        changes are auditable.
      </div>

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
          <li>Published in one of the 13 dedicated aging journals (see Chapter 1).</li>
          <li>OpenAlex-tagged with one of the seven aging topics in the topic crawl.</li>
          <li>
            Explicit aging-related MeSH term (aging, cellular senescence,
            longevity, etc.) — via PubMed enrichment,{" "}
            <span className="italic">not yet implemented</span>.
          </li>
        </ul>
      </Section>

      <Section id="rank-views" heading="Three views: 5y, lifetime, this year">
        <p>
          The same researcher looks different depending on the window. The
          page exposes three:
        </p>
        <ul className="mt-3 ml-5 list-disc space-y-2">
          <li>
            <span className="font-medium">Last 5 years</span> — papers
            published in the last 5 full years, citations to date, FWCI-normalized.{" "}
            <strong>Default view.</strong> This is the closest signal to
            &ldquo;who is driving aging science right now.&rdquo; Prevents
            long-careered researchers from dominating on momentum alone.
          </li>
          <li>
            <span className="font-medium">Lifetime</span> — all aging-scoped
            papers across the researcher&rsquo;s career. Expect Hayflick,
            Olovnikov, Harman, Sinclair, López-Otín, Kenyon, Partridge,
            Horvath here. This is correct: these are the researchers who
            shaped the field. It is not a &ldquo;currently active&rdquo; list.
          </li>
          <li>
            <span className="font-medium">This year</span> — papers published
            in the current calendar year. Deliberately labeled{" "}
            <em>preliminary</em>: a 2026 landmark paper has not yet
            accumulated the citations that will eventually place it. Useful
            for &ldquo;what&rsquo;s happening now,&rdquo; not for ranking
            quality.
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
          See <a href="#limitations" className="underline underline-offset-2">Known limitations</a>.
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

      <Section id="rank-v1" heading="v1 shipping formula (proxy, live now)">
        <p>
          Per-paper author position, year, and journal are not yet enriched
          against OpenAlex works data. Until that pipeline lands, the shipped
          formula is a proxy computed from aggregate fields:
        </p>
        <pre className="mt-3 overflow-x-auto rounded border border-zinc-200 bg-zinc-50 p-4 font-mono text-[13px] text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
{`v1_score = citedBy × (agingPaperCount / pubCount)

reads as: "if a researcher's citations were distributed evenly
across their papers, how many citations would the aging subset
have attracted."`}
        </pre>
        <p className="mt-3">
          Properties:
        </p>
        <ul className="mt-2 ml-5 list-disc space-y-1">
          <li>Rewards both citation success and aging-research focus share.</li>
          <li>
            Does <strong>not</strong> use author position (don&rsquo;t have it).
            Does <strong>not</strong> use journal IF (deliberately, per DORA).
          </li>
          <li>
            Lifetime only. 5-year and this-year views require per-paper year
            data and are not computable from current fields.
          </li>
          <li>
            Will be replaced by the target formula above when the per-paper
            pipeline ships. Rankings will be versioned (v1 → v2) so changes
            are visible.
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
            <span className="font-medium">
              Independence is not modelled.
            </span>{" "}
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
            <span className="font-medium">
              Featured tier only in v1.
            </span>{" "}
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
                <li>Lifetime ranking, alive-only default, In Memoriam view.</li>
                <li>Country filter and country rank.</li>
                <li>Proxy score (<code className="font-mono text-[13px]">citedBy × agingPaperCount / pubCount</code>).</li>
              </ul>
            </dd>
          </div>
          <div>
            <dt className="font-medium text-zinc-900 dark:text-zinc-100">Next (v2 pipeline)</dt>
            <dd className="mt-1 ml-5">
              <ul className="list-disc space-y-1">
                <li>
                  Per-paper OpenAlex enrichment:{" "}
                  <code className="font-mono text-[13px]">authorships[].author_position</code>,{" "}
                  <code className="font-mono text-[13px]">is_corresponding</code>,
                  publication year, cited-by count.
                </li>
                <li>FWCI expected-citation table by year × doc type.</li>
                <li>Predatory-journal exclusion list.</li>
                <li>5-year and this-year views light up.</li>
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
  );
}

function ChapterHeader({
  number,
  title,
  subtitle,
  draft,
}: {
  number: string;
  title: string;
  subtitle: string;
  draft?: boolean;
}) {
  return (
    <div className="border-b border-zinc-200 pb-4 dark:border-zinc-800">
      <div className="flex items-baseline gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400">
          {number}
        </span>
        {draft && (
          <span className="rounded-full border border-amber-400/50 bg-amber-100/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/10 dark:text-amber-200">
            Draft
          </span>
        )}
      </div>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
        {title}
      </h2>
      <p className="mt-1 text-[14px] text-zinc-600 dark:text-zinc-400">
        {subtitle}
      </p>
    </div>
  );
}

function Section({
  id,
  heading,
  children,
}: {
  id: string;
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <h3 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mb-3">
        {heading}
      </h3>
      {children}
    </section>
  );
}
