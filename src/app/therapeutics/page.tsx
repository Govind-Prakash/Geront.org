import { SectionHeader } from "@/components/SectionHeader";
import { THERAPEUTICS } from "@/data/therapeutics";
import { TherapeuticsList } from "./TherapeuticsList";

export const metadata = { title: "Therapeutics" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Interventions"
        title="Aging Therapeutics"
        description="Candidate interventions in aging — small molecules, peptides, biologics, and gene therapies. Includes NIA ITP-tested compounds with reported lifespan effects."
        count={`${THERAPEUTICS.length} candidates`}
      />
      <TherapeuticsList />
    </div>
  );
}
