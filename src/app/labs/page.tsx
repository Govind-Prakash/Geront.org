import { SectionHeader } from "@/components/SectionHeader";
import { LABS } from "@/data/labs";
import { INSTITUTES } from "@/data/institutes";
import { RESEARCHERS } from "@/data/researchers";
import { LabsList } from "./LabsList";

export const metadata = { title: "Labs" };

export default function Page() {
  // Precompute two small lookup maps server-side so the client doesn't
  // need to ship 18k researchers + 220 institutes just to resolve links.
  // Only entries that actually have a lab reference are included.
  const researcherSlugs = new Set(RESEARCHERS.map((r) => r.slug));
  const piSlugByLab: Record<string, string> = {};
  for (const l of LABS) {
    if (l.piSlug && researcherSlugs.has(l.piSlug)) piSlugByLab[l.slug] = l.piSlug;
  }

  const instituteSlugByName: Record<string, string> = {};
  for (const i of INSTITUTES) {
    instituteSlugByName[i.name.toLowerCase()] = i.slug;
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Labs"
        description="Research groups across the aging field, each led by a principal investigator. Search by lab, PI, institute, or focus."
        count={`${LABS.length.toLocaleString()} labs`}
      />
      <LabsList
        labs={LABS}
        piSlugByLab={piSlugByLab}
        instituteSlugByName={instituteSlugByName}
      />
    </div>
  );
}
