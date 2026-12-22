import Image from "next/image";
import Link from "next/link";

export const metadata = {
  title: "About · Why Geront",
  description:
    "Why Govind Prakash started Geront — a personal story about finding a way into aging research and building a map of the field for anyone who wants to follow.",
};

export default function Page() {
  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500">
          About · The story behind Geront
        </p>
        <Link
          href="/"
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Home
        </Link>
      </div>

      <h1 className="mt-3 font-display text-5xl sm:text-6xl md:text-7xl leading-[0.95]">
        Why I started Geront.
      </h1>

      <div className="mt-10 flex flex-col sm:flex-row sm:items-center gap-6">
        <Image
          src="/geront-images/govind.jpg"
          alt="Govind Prakash"
          width={600}
          height={600}
          className="h-28 w-28 rounded-full object-cover shrink-0 ring-1 ring-zinc-200 dark:ring-zinc-800"
          priority
        />
        <div>
          <div className="font-medium text-lg">Govind Prakash</div>
          <div className="text-sm text-zinc-600 dark:text-zinc-400">
            Biogerontologist who codes · Marie Curie fellow · Founder, Geront
          </div>
          <div className="mt-2 flex gap-3 text-xs text-zinc-500">
            <a
              href="https://www.linkedin.com/in/drgovind"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              LinkedIn
            </a>
            <span>·</span>
            <a
              href="https://twitter.com/drgovindprakash"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Twitter
            </a>
            <span>·</span>
            <a
              href="https://instagram.com/thegovindprakash"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              Instagram
            </a>
            <span>·</span>
            <a
              href="https://github.com/Govind-Prakash"
              target="_blank"
              rel="noreferrer"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="mt-12 prose-like space-y-6 text-[17px] leading-relaxed text-zinc-800 dark:text-zinc-200">
        <p>
          When I first became curious about aging science, I couldn&apos;t find
          a way in. YouTube videos were motivating but shallow. Review articles
          were either too basic to be useful or too dense to touch without
          years of training. There was a huge gap between &ldquo;aging research
          sounds important&rdquo; and &ldquo;here is how you actually start.&rdquo;
        </p>
        <p>
          That gap was personal. I wanted to work in biogerontology, and I
          spent a long time just figuring out who the people were, which labs
          mattered, where to study, what to read, what tools to pick up,
          what the field even argued about. None of this was consolidated
          anywhere. It still isn&apos;t.
        </p>

        <blockquote className="not-italic pl-5 border-l-2 border-emerald-500 font-display text-2xl leading-snug text-zinc-900 dark:text-zinc-100">
          &ldquo;If you want to go fast, go alone. If you want to go far,
          go together.&rdquo;
        </blockquote>

        <p>
          I started Geront because I believed the aging field needed a
          multidisciplinary community — one where a student in India, a
          postdoc in Cologne, and a biotech founder in San Francisco could
          find each other, see what everyone was working on, and collaborate.
          I tried to build it alone first. I quickly realised that was a bad
          idea. My friend Tushar joined, and together we put up the first
          version.
        </p>
        <p>
          The first version of Geront was a community platform — profiles,
          forums, groups. It taught me a lot about what the field actually
          needs, and what it doesn&apos;t. What it needs is <strong>clarity</strong>:
          a map of every researcher, lab, institute, paper, grant, trial,
          clock, and conference in one place. What it doesn&apos;t need is
          another social network.
        </p>
        <p>
          So I&apos;m rebuilding it. This new Geront is the aging research
          intelligence layer — a data product, not a community. Every
          institute, every researcher, every clock, every trial you see on
          this site is a real entry in the graph. In the next phase an LLM
          will answer questions by citing the field&apos;s own literature,
          and every researcher will be auto-indexed from OpenAlex with the
          option to claim and edit their profile via ORCID.
        </p>
        <p>
          If this platform motivates even one student to pursue
          biogerontology as a career, or helps one researcher find the
          collaborator or paper they were looking for, that&apos;s success
          for me.
        </p>
        <p className="text-zinc-500 italic">
          — Govind
        </p>
      </div>

      <div className="mt-16 pt-6 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500">
        Geront is in Phase 0 of a rebuild. See the public roadmap in the{" "}
        <a
          href="https://github.com/Govind-Prakash/Geront.org"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          GitHub repository
        </a>
        .
      </div>
    </article>
  );
}
