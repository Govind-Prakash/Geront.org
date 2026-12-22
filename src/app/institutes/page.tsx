import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { INSTITUTES } from "@/data/institutes";

export const metadata = { title: "Institutes" };

export default function Page() {
  const byCountry = INSTITUTES.reduce<Record<string, typeof INSTITUTES>>(
    (acc, i) => {
      (acc[i.country] ??= []).push(i);
      return acc;
    },
    {}
  );
  const countries = Object.keys(byCountry).sort();

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Institutes & Universities"
        description="Dedicated academic and government aging research centers worldwide. Industry research labs are listed separately under Companies."
        count={`${INSTITUTES.length} institutes · ${countries.length} countries`}
      />

      <div className="mt-10 space-y-10">
        {countries.map((country) => (
          <section key={country}>
            <h2 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3">
              {country}
            </h2>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {byCountry[country].map((i) => (
                <li key={i.slug}>
                  <Link
                    href={`/institutes/${i.slug}`}
                    className="py-3 flex items-baseline justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 -mx-3 px-3 rounded transition-colors"
                  >
                    <div className="min-w-0 text-sm font-medium">{i.name}</div>
                    <div className="shrink-0 text-sm text-zinc-500">
                      {i.city}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
