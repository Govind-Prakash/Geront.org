import { ChapterHeader, Section } from "../MethodologyNav";

export const metadata = {
  title: "Methodology — Selection",
  description:
    "How Geront chooses which researchers, labs, trials, and other records to include. Pipeline rules, filters, deliberate exclusions, and known gaps.",
};

export default function Page() {
  return (
    <>
      <ChapterHeader
        number="Chapter 1"
        title="Selecting researchers and everything else"
        subtitle="Which records get into the dataset, and why."
      />

      <div className="mt-10 space-y-12">
            <Section id="researchers" heading="Researchers — the algorithmic part">
              <p>
                Researchers come from two OpenAlex pipelines that run against aging
                literature from 2015 onward.
              </p>
              <ol className="mt-4 ml-5 list-decimal space-y-2">
                <li>
                  <span className="font-medium">Journal crawl.</span> Every author on
                  every paper published in 12 dedicated biogerontology journals:
                  Aging Cell, Nature Aging, GeroScience, MoAD, Aging Albany,
                  J Gerontology Series A, Ageing Research Reviews, Biogerontology,
                  Rejuvenation Research, Experimental Gerontology, Lancet Healthy
                  Longevity, Aging and Disease.
                </li>
                <li>
                  <span className="font-medium">Topic crawl.</span> Every author on
                  papers OpenAlex has tagged with one of five aging-biology topics:
                  Model-organism aging, Telomeres &amp; senescence, Sirtuins &amp;
                  resveratrol, Autophagy, Nutrition &amp; aging (sarcopenia, frailty,
                  clinical nutrition in elderly).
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
                in the 12 dedicated aging journals plus aging-topic-tagged papers in
                general journals (Nature, Cell, PNAS, Nature Communications, Cell
                Reports, PLoS Genetics, etc.), deduped by OpenAlex work ID. Someone
                whose aging work appears mostly in general journals is counted as
                fairly as someone who publishes in Aging Cell.
              </p>

              <p className="mt-6">
                <span className="font-medium">Aging-focus classification.</span>{" "}
                A second pass classifies each researcher as{" "}
                <em>aging-focused</em> or <em>aging-adjacent</em> via the{" "}
                <code className="font-mono text-[13px]">isAgingFocused</code>{" "}
                flag. Two layers:
              </p>
              <ol className="mt-3 ml-5 list-decimal space-y-3">
                <li>
                  <span className="font-medium">LLM verdict (preferred).</span>{" "}
                  For each researcher with abstracts available, Gemini 2.5
                  Flash Lite or Claude Haiku 4.5 reads their top-cited and
                  most-recent paper titles + abstract excerpts and classifies
                  whether their research program addresses aging. Each verdict
                  stores{" "}
                  <code className="font-mono text-[13px]">agingFocusSource: &quot;llm&quot;</code>{" "}
                  plus a short reason and confidence level for audit.
                </li>
                <li>
                  <span className="font-medium">Rule-based fallback.</span>{" "}
                  For researchers not yet LLM-classified (abstract fetch
                  pending, hand-curated entries without openAlexId, or
                  classifier credit-exhausted mid-run): fall back to{" "}
                  <code className="font-mono text-[12px]">
                    journalPaperCount &ge; 1 || topicCount &ge; 2
                  </code>
                  .
                </li>
              </ol>
              <p className="mt-4">
                <span className="font-medium">Current coverage:</span>{" "}
                10,755 of 16,313 Featured researchers (66%) are LLM-verified,
                96.4% at high confidence. The remaining 34% carry the
                rule-based fallback, which is known to under-filter (it marks
                some mechanism biologists as aging-focused when they study the
                mechanism in non-aging contexts). As LLM budget allows, the
                remainder will be reclassified.
              </p>
              <p className="mt-4">
                The LLM prompt distinguishes three in-scope categories:
              </p>
              <ul className="mt-2 ml-5 list-disc space-y-1">
                <li>
                  Direct aging biologists (lifespan, healthspan, aging
                  biomarkers, longevity interventions)
                </li>
                <li>
                  Clinical / epidemiological aging research (BLSA, Framingham,
                  UK Biobank aging cohorts)
                </li>
                <li>
                  Mechanism researchers with demonstrated aging-phenotype
                  link (e.g., autophagy KO mice showing premature aging)
                </li>
              </ul>
              <p className="mt-3">
                And excludes: pure mechanism biochemists whose work never
                addresses aging directly (e.g., ubiquitin-proteasome
                biochemistry → aging-adjacent, not aging-focused), cancer
                researchers studying senescence as tumor suppression,
                development/cell-biology work in C. elegans that doesn&rsquo;t
                address lifespan or aging. Examples of the distinction: Noboru
                Mizushima (autophagy mechanism, no aging-phenotype work in his
                papers) → aging-adjacent. Luigi Ferrucci (BLSA, clinical
                geroscience) → aging-focused. Aaron Ciechanover (UPS
                biochemistry) → aging-adjacent. Cynthia Kenyon (daf-2
                longevity mutants) → aging-focused.
              </p>
              <p className="mt-3">
                <code className="font-mono text-[13px]">/researchers</code>{" "}
                defaults to showing only{" "}
                <code className="font-mono text-[13px]">
                  isAgingFocused: true
                </code>
                . A &ldquo;Scope&rdquo; toggle in the filter sidebar opts into
                the full dataset when you want to see aging-adjacent
                researchers (e.g., for a specific mechanism survey that
                deliberately includes cancer-autophagy work).
              </p>
            </Section>

            <Section id="tiers" heading="Featured vs Extended">
              <p>Once an author passes the filters they land in one of two tiers.</p>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt className="font-medium text-zinc-900 dark:text-zinc-100">
                    Featured ({"~"}16,000)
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
                    Extended ({"~"}153,000)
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
              <p>
                The site covers <em>biogerontology</em> — biology of aging — not
                gerontology broadly. Several OpenAlex topics and one journal were
                considered and explicitly rejected to keep that focus.
              </p>
              <p className="mt-4">
                <span className="font-medium">Removed in 2026-12 scope cut (S2b)</span>{" "}
                — these added primarily non-biology researchers to the dataset
                (social gerontology, policy, positive psychology). Removed records
                are preserved in{" "}
                <code className="font-mono text-[12px]">src/data/archive/</code>{" "}
                for possible future resurrection into a separate social-gerontology
                product.
              </p>
              <ul className="mt-2 ml-5 list-disc space-y-2">
                <li>
                  <span className="font-mono text-[13px]">
                    T12811 Aging, Health, and Disability
                  </span>{" "}
                  — WHO healthy-ageing policy, social isolation, loneliness,
                  caregiver research, elder disability. Policy and public health,
                  not aging biology.
                </li>
                <li>
                  <span className="font-mono text-[13px]">
                    T11265 Aging and Gerontology Research
                  </span>{" "}
                  — subjective well-being, PERMA, positive psychology, social-cognitive
                  aging, loneliness. Occasional biology papers here are captured by
                  the biology topics anyway.
                </li>
                <li>
                  <span className="font-mono text-[13px]">
                    J Gerontology Series B
                  </span>{" "}
                  — the social sciences arm. Series A (biological + medical) is
                  retained.
                </li>
              </ul>
              <p className="mt-4">
                <span className="font-medium">Never crawled</span> — considered
                initially and rejected:
              </p>
              <ul className="mt-2 ml-5 list-disc space-y-2">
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
    </>
  );
}
