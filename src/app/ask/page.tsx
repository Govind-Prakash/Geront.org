import { Placeholder } from "@/components/Placeholder";

export const metadata = { title: "Ask Geront" };

export default function Page() {
  return (
    <Placeholder
      title="Ask Geront"
      phase="Phase 4"
      summary="RAG over the aging literature. Ask anything — 'what's the current evidence on rapamycin + metformin in mice?' or 'what phase-2 senolytic trials are running now?' — and get a cited answer linked back to source papers and their authors' Geront profiles."
    />
  );
}
