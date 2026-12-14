import { Placeholder } from "@/components/Placeholder";

export const metadata = { title: "Weekly Digest" };

export default function Page() {
  return (
    <Placeholder
      title="Weekly Digest"
      phase="Phase 3"
      summary="LLM-summarized new aging papers, every week. Automated pipeline from PubMed + bioRxiv → topic classification → 3-sentence TL;DRs → static post and email."
    />
  );
}
