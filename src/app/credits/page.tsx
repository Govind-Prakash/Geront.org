import Link from "next/link";
import ATTRIB from "@/data/photo-attribution.json";
import { RESEARCHERS } from "@/data/researchers";

export const metadata = {
  title: "Photo credits",
  description:
    "Attribution for Creative Commons-licensed photos of researchers used on Geront, fetched from Wikimedia Commons via Wikidata.",
};

type AttribRecord = {
  status: string;
  qid?: string;
  filename?: string;
  licence?: string | null;
  author?: string | null;
  licenceUrl?: string | null;
};

const attrib = ATTRIB as Record<string, AttribRecord>;

export default function Page() {
  const credits = Object.entries(attrib)
    .filter(([, v]) => v?.status === "ok")
    .map(([slug, v]) => ({
      slug,
      name: RESEARCHERS.find((r) => r.slug === slug)?.name ?? slug,
      ...v,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <article className="mx-auto max-w-3xl px-6 py-16">
      <div className="flex items-baseline justify-between gap-6">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
          Credits · Photo attribution
        </p>
        <Link
          href="/"
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          ← Home
        </Link>
      </div>
      <h1 className="mt-3 font-display text-5xl tracking-tight leading-[1.05]">
        Photo credits
      </h1>
      <p className="mt-4 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
        Researcher profile photos are Creative Commons-licensed images fetched
        from Wikimedia Commons via each researcher&apos;s Wikidata entry,
        matched by ORCID. Each photo below credits its licence and original
        uploader. If you&apos;re a researcher and would like your photo added
        or removed, please contact us.
      </p>

      <div className="mt-10 text-sm text-zinc-500">
        {credits.length} photos · all Creative Commons
      </div>

      <ul className="mt-4 divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
        {credits.map((c) => (
          <li key={c.slug} className="py-3 text-sm">
            <Link
              href={`/researchers/${c.slug}`}
              className="font-medium hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline underline-offset-2"
            >
              {c.name}
            </Link>
            <div className="mt-0.5 text-xs text-zinc-500">
              {c.filename && <span>{c.filename}</span>}
              {c.author && <span> · {c.author}</span>}
              {c.licence && (
                <>
                  {" · "}
                  {c.licenceUrl ? (
                    <a
                      href={c.licenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
                    >
                      {c.licence}
                    </a>
                  ) : (
                    c.licence
                  )}
                </>
              )}
              {c.qid && (
                <>
                  {" · "}
                  <a
                    href={`https://www.wikidata.org/wiki/${c.qid}`}
                    target="_blank"
                    rel="noreferrer"
                    className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100"
                  >
                    {c.qid}
                  </a>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>

      <p className="mt-10 text-xs text-zinc-500">
        Images are hosted on this site but copyright belongs to their original
        creators. Licences include CC BY, CC BY-SA, and CC0 variants as
        indicated above. Where the licence requires attribution, the original
        author is credited.
      </p>
    </article>
  );
}
