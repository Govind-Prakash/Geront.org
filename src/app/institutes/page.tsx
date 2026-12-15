import Link from "next/link";
import { SectionHeader } from "@/components/SectionHeader";
import { INSTITUTES, type Institute } from "@/data/institutes";

export const metadata = { title: "Institutes" };

function groupByCountry(list: Institute[]) {
  const byCountry = list.reduce<Record<string, Institute[]>>((acc, i) => {
    (acc[i.country] ??= []).push(i);
    return acc;
  }, {});
  return { byCountry, countries: Object.keys(byCountry).sort() };
}

export default function Page() {
  const academic = INSTITUTES.filter((i) => (i.type ?? "academic") !== "industry");
  const industry = INSTITUTES.filter((i) => i.type === "industry");

  const acad = groupByCountry(academic);
  const ind = groupByCountry(industry);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Institutes & Universities"
        description="Dedicated aging research centers around the world — both academic/government and industry research labs. Coverage: all NIA-funded centers and curated international institutes."
        count={`${INSTITUTES.length} total · ${academic.length} academic · ${industry.length} industry research`}
      />

      <Section
        heading="Academic & government"
        subtitle={`${academic.length} institutes across ${acad.countries.length} countries`}
        groups={acad}
        accent="emerald"
      />

      <Section
        heading="Industry research labs"
        subtitle={`${industry.length} in-house research labs of longevity biotechs`}
        groups={ind}
        accent="amber"
      />
    </div>
  );
}

function Section({
  heading,
  subtitle,
  groups,
  accent,
}: {
  heading: string;
  subtitle: string;
  groups: { byCountry: Record<string, Institute[]>; countries: string[] };
  accent: "emerald" | "amber";
}) {
  if (groups.countries.length === 0) return null;
  const dot = accent === "emerald" ? "bg-emerald-500" : "bg-amber-500";
  return (
    <section className="mt-12">
      <div className="flex items-baseline gap-3 mb-6">
        <span className={`inline-block h-2 w-2 rounded-full ${dot}`} />
        <h2 className="font-display text-2xl tracking-tight">{heading}</h2>
        <span className="text-xs text-zinc-500">{subtitle}</span>
      </div>
      <div className="space-y-8">
        {groups.countries.map((country) => (
          <section key={country}>
            <h3 className="text-xs font-medium uppercase tracking-[0.15em] text-zinc-500 mb-3">
              {country}
            </h3>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800">
              {groups.byCountry[country].map((i) => (
                <li key={i.slug}>
                  <Link
                    href={`/institutes/${i.slug}`}
                    className="py-3 flex items-baseline justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 -mx-3 px-3 rounded transition-colors"
                  >
                    <div className="min-w-0 font-medium">{i.name}</div>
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
    </section>
  );
}
