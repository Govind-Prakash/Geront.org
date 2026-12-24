import { ChapterHeader, Section } from "./MethodologyNav";

export const metadata = {
  title: "Methodology — Overview",
  description:
    "How to read the Geront methodology. What this document is, how often it updates, how formulas are versioned, and how to report issues.",
};

export default function Page() {
  return (
    <>
      <ChapterHeader
        title="Overview"
        subtitle="How to read the Geront methodology."
      />

      <div className="mt-10 space-y-12">
        <Section id="what" heading="What this is">
          <p>
            The methodology documents <em>how</em> Geront builds and ranks its
            dataset of aging researchers, labs, institutes, trials, companies,
            and the rest. It is not a user guide; it is a reference for anyone
            who needs to know <em>why a specific number is what it is</em>.
          </p>
          <p className="mt-3">
            It&rsquo;s split into chapters. The sidebar is the table of contents.
            Click a chapter title to open it; click the chevron to peek at its
            sections without leaving the current page.
          </p>
          <ul className="mt-4 ml-5 list-disc space-y-1">
            <li>
              <span className="font-medium">Chapter 1 — Selection.</span> Which
              records enter the dataset, which are explicitly excluded, and
              what&rsquo;s hand-curated vs algorithmic.
            </li>
            <li>
              <span className="font-medium">Chapter 2 — Ranking.</span> How
              researchers are scored, what the current formula is, where it
              falls short, and what&rsquo;s shipping next.
            </li>
          </ul>
        </Section>

        <Section id="cadence" heading="Update cadence">
          <p>
            Methodology text is updated whenever the underlying pipeline
            changes, not on a fixed schedule. Dataset refreshes (citations,
            affiliations, new researchers) run in cron pipelines described in
            the relevant chapter.
          </p>
          <ul className="mt-4 ml-5 list-disc space-y-1">
            <li>
              Researcher records: typically re-crawled weekly from OpenAlex.
            </li>
            <li>
              Citation counts: refreshed in bulk; each researcher carries a{" "}
              <code className="font-mono text-[13px]">lastCitationVerified</code>{" "}
              date stamped on the latest refresh.
            </li>
            <li>
              Hand-curated records (institutes, companies, trials, etc.):
              updated when a change is observed or flagged.
            </li>
          </ul>
        </Section>

        <Section id="versioning" heading="Versioning">
          <p>
            The ranking formula is versioned (v1, v2, …) and changes are
            documented in Chapter 2. When a formula changes, researcher ranks
            shift — that&rsquo;s expected, not a bug. The version badge on{" "}
            <code className="font-mono text-[13px]">/rank</code> shows which
            formula produced the currently displayed numbers.
          </p>
          <p className="mt-3">
            Inclusion rules (Chapter 1) are not versioned the same way: they
            evolve as the pipeline matures, with the chapter text kept current
            to reflect what actually ran most recently.
          </p>
        </Section>

        <Section id="report" heading="Reporting issues">
          <p>
            Every record carries a source URL where that&rsquo;s meaningful.
            If a researcher is missing, a trial is miscategorised, an
            institute&rsquo;s affiliation is wrong, or a deceased researcher
            is still listed as active, open an issue on{" "}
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
