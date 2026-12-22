// Parse freeform `deadline` text on each opportunity into structured
// fields so the UI can compute open/closed/rolling status.
//
// Writes two new fields per opportunity:
//   deadlineKind: "date" | "rolling" | "closed" | "unknown"
//   deadlineDate: ISO yyyy-mm-dd when kind === "date"
//
// The open/closed decision is deferred to the client component (uses
// Date.now() in a useEffect so it stays fresh between builds).
//
// Usage: node scripts/parse-opportunity-deadlines.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/opportunities.ts");

const MONTHS = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
};

// Find every "Month D, YYYY" or "Month YYYY" date in the text, return ISO strings.
function extractDates(text) {
  const dates = [];
  const re = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sep|sept|oct|nov|dec)\.?\s+(?:(\d{1,2}),?\s+)?(\d{4})\b/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const month = MONTHS[m[1].toLowerCase()];
    const day = m[2] ? parseInt(m[2], 10) : 15; // mid-month if day unspecified
    const year = parseInt(m[3], 10);
    if (!month || year < 2000 || year > 2100) continue;
    dates.push(new Date(Date.UTC(year, month - 1, day)));
  }
  // Also catch ISO yyyy-mm-dd
  const isoRe = /\b(20\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/g;
  while ((m = isoRe.exec(text)) !== null) {
    dates.push(new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10))));
  }
  return dates;
}

function classify(deadline) {
  if (!deadline) return { kind: "unknown" };
  const low = deadline.toLowerCase();

  if (/\brolling\b|no fixed (deadline|submission)/.test(low)) {
    return { kind: "rolling" };
  }

  // Explicit closed statement with no future date
  const dates = extractDates(deadline);
  if (dates.length === 0) {
    if (/\bclosed\b/.test(low)) return { kind: "closed" };
    return { kind: "unknown" };
  }

  // Pick the latest date mentioned — usually the "closes" or "due" date.
  const latest = dates.reduce((a, b) => (a > b ? a : b));
  return { kind: "date", deadlineDate: latest.toISOString().slice(0, 10) };
}

async function main() {
  const src = await fs.readFile(FILE, "utf8");
  const entryRe = /\{"slug"[^\n]+\}/g;
  const entries = [...src.matchAll(entryRe)];
  console.log(`parsing ${entries.length} opportunities`);

  let newSrc = src;
  const counts = { date: 0, rolling: 0, closed: 0, unknown: 0, noDeadline: 0 };

  for (const m of entries) {
    const obj = JSON.parse(m[0]);
    if (!obj.deadline) {
      counts.noDeadline++;
      continue;
    }
    const c = classify(obj.deadline);
    counts[c.kind] = (counts[c.kind] || 0) + 1;
    obj.deadlineKind = c.kind;
    if (c.deadlineDate) obj.deadlineDate = c.deadlineDate;
    // Also preserve the sourceUrl and existing fields — JSON.stringify + replace
    const replacement = JSON.stringify(obj);
    newSrc = newSrc.replace(m[0], replacement);
  }

  await fs.writeFile(FILE, newSrc);
  console.log("\nParsed:");
  for (const [k, v] of Object.entries(counts)) console.log(`  ${k.padEnd(12)} ${v}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
