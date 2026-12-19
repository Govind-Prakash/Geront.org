import { SectionHeader } from "@/components/SectionHeader";
import { DIAGNOSTICS } from "@/data/diagnostics";
import { DiagnosticsList } from "./DiagnosticsList";

export const metadata = { title: "Diagnostics" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Interventions"
        title="Aging Biomarkers & Diagnostics"
        description="Tests that measure biological age, hallmarks of aging, or age-related damage — epigenetic clocks, proteomic panels, imaging biomarkers, and consumer tests."
        count={`${DIAGNOSTICS.length} tests`}
      />
      <DiagnosticsList />
    </div>
  );
}
