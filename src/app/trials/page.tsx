import { Placeholder } from "@/components/Placeholder";

export const metadata = { title: "Clinical Trials" };

export default function Page() {
  return (
    <Placeholder
      title="Clinical Trials"
      phase="Phase 3"
      summary="ClinicalTrials.gov filtered for gerotherapeutics: rapamycin, metformin, senolytics, NAD+ precursors, GLP-1 agonists with aging endpoints, 17α-estradiol, SGLT2 inhibitors, and more. Each trial linked to its sponsor and PI."
    />
  );
}
