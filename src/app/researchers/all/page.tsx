import fs from "node:fs";
import path from "node:path";
import { SectionHeader } from "@/components/SectionHeader";
import { SearchAll } from "./SearchAll";
import { RESEARCHERS } from "@/data/researchers";

// Read extended count at build time — direct JSON import crashes the
// TS checker trying to infer a 177k-element literal type.
const EXTENDED_COUNT = (
  JSON.parse(
    fs.readFileSync(
      path.join(process.cwd(), "src/data/researchers-extended.json"),
      "utf8"
    )
  ) as unknown[]
).length;

export const metadata = { title: "Search all researchers" };

export default function Page() {
  const total = RESEARCHERS.length + EXTENDED_COUNT;
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <SectionHeader
        eyebrow="People"
        title="Search all researchers"
        description="The full OpenAlex aging corpus — every author who has published in dedicated aging journals. Lower signal than the Featured list: includes postdocs, grad students, and single-paper contributors. Use this when you can't find a specific name on the main page."
        count={`${total.toLocaleString()} researchers`}
      />
      <SearchAll />
    </div>
  );
}
