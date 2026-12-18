import { SectionHeader } from "@/components/SectionHeader";
import { UPCOMING_CONFERENCES } from "@/data/conferences";
import { ConferencesList } from "./ConferencesList";

export const metadata = { title: "Conferences & Deadlines" };

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="Events"
        title="Conferences & Deadlines"
        description="Upcoming conferences and symposia in aging research. Click any event for website, call-for-papers deadline, and calendar export."
        count={`${UPCOMING_CONFERENCES.length} tracked`}
      />
      <ConferencesList />
    </div>
  );
}
