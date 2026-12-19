import { SectionHeader } from "@/components/SectionHeader";
import { JOURNALS } from "@/data/journals";
import { JournalsList } from "./JournalsList";

export const metadata = { title: "Journals" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Reference"
        title="Aging Journals"
        description="Peer-reviewed journals publishing aging research — from specialty biogerontology outlets to broader life-science journals that regularly feature longevity work."
        count={`${JOURNALS.length} journals`}
      />
      <JournalsList />
    </div>
  );
}
