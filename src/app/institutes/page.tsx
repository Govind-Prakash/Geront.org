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
        description="Dedicated aging research centers around the world. Auto-populated for v1, enriched via OpenAlex affiliation data in later phases."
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
                <li
                  key={i.slug}
                  className="py-3 flex items-baseline justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="font-medium">{i.name}</div>
                  </div>
                  <div className="shrink-0 text-sm text-zinc-500">
                    {i.city}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
