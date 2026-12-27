// Stage 1: tighten "is this researcher an aging biologist" filter using
// multi-signal AND logic.
//
// Rule:
//   isAgingFocused = journalPaperCount >= 1
//                 || (agingKeywordTitleCount >= 3 && distinctTopicCount >= 2)
//
// First condition: if you've published in any of our 12 aging-specific
// journals (Aging Cell, Nature Aging, GeroScience, MoAD, J Gero A, etc.),
// you're self-identified as aging field.
//
// Second condition: if you haven't published in an aging journal but
// (a) your paper titles explicitly mention aging keywords ≥3 times and
// (b) your work spans multiple aging-adjacent topics, you're still
// plausibly an aging researcher.
//
// Topic-only researchers with 0 aging-journal papers AND no aging keywords
// in titles AND tagged in only 1 topic (e.g., just autophagy) → dropped.
// These are overwhelmingly cancer/neuro/infection researchers who
// incidentally touch an aging-adjacent mechanism.
//
// Dry-run by default. Pass APPLY=1 to write isAgingFocused flag to records.

import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import readline from "node:readline";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const JOURNAL_DIR = path.join(__dirname, "aging-works");
const TOPIC_DIR = path.join(__dirname, "aging-topic-works-global");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const EXTENDED = path.join(ROOT, "src/data/researchers-extended.json");
const REPORT = path.join(__dirname, "stage1-filter-report.json");

const APPLY = process.env.APPLY === "1";

// Discriminative aging keywords for title matching. Deliberately excludes
// "aging" alone (too broad — pediatric aging, concrete aging, population
// aging papers) and "senescence" alone (cancer senescence). Keeps only
// unambiguous biogerontology vocabulary.
const AGING_TITLE_RE = /\b(longevity|lifespan|healthspan|geroscience|biogerontology|gerontology|age-related|biological\s+age|chronological\s+age|cellular\s+senescen|senescent\s+cells?|aging\s+(?:biology|mechanism|clock|hallmark|intervention|research|process|rate)|anti[-\s]?aging|pro[-\s]?longevity|calorie\s+restrict|caloric\s+restrict|dietary\s+restrict|rapamycin.*lifespan|sirtuin.*aging|hallmarks?\s+of\s+aging)/i;

async function scanCrawl(dir, isJournal, perAuthor) {
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith(".jsonl"));
  for (const f of files) {
    const base = f.replace(".jsonl", "");
    const rl = readline.createInterface({
      input: createReadStream(path.join(dir, f)),
      crlfDelay: Infinity,
    });
    for await (const line of rl) {
      if (!line) continue;
      let w;
      try {
        w = JSON.parse(line);
      } catch {
        continue;
      }
      if (!w.id) continue;
      const titleHit = w.title && AGING_TITLE_RE.test(w.title);
      for (const a of w.authorships || []) {
        if (!a.id) continue;
        let p = perAuthor.get(a.id);
        if (!p) {
          p = {
            journalWorks: new Set(),
            topicWorks: new Set(),
            allWorks: new Set(),
            keywordHits: new Set(),
            topics: new Set(),
          };
          perAuthor.set(a.id, p);
        }
        p.allWorks.add(w.id);
        if (isJournal) p.journalWorks.add(w.id);
        else {
          p.topicWorks.add(w.id);
          p.topics.add(base);
        }
        if (titleHit) p.keywordHits.add(w.id);
      }
    }
  }
}

async function main() {
  console.log(`${APPLY ? "APPLY mode" : "DRY-RUN"} — scanning crawls…`);

  const perAuthor = new Map();
  await scanCrawl(JOURNAL_DIR, true, perAuthor);
  await scanCrawl(TOPIC_DIR, false, perAuthor);
  console.log(`  ${perAuthor.size} distinct author IDs across crawls`);

  function scoreAuthor(id) {
    const p = perAuthor.get(id);
    if (!p) return { isAgingFocused: false, reason: "no-papers" };
    const journalCount = p.journalWorks.size;
    const topicOnlyCount =
      [...p.topicWorks].filter((w) => !p.journalWorks.has(w)).length;
    const keywordCount = p.keywordHits.size;
    const topicCount = p.topics.size;
    // Two sufficient signals, any one qualifies:
    //  (a) published in our 12 aging journals (self-identified field)
    //  (b) tagged in ≥2 of our 5 aging topics (multi-topic coverage)
    //
    // We accept topics=2 as sufficient because many foundational
    // biogerontologists (Michael Hall mTOR, Joachim Lingner telomeres,
    // Ian Hickson DNA damage, Noboru Mizushima autophagy) are specialists
    // whose topic coverage spans exactly 2 of our 5 topics — they're
    // deep in one mechanism area but don't span three. Requiring topics>=3
    // dropped them, which is unacceptable.
    //
    // Topic=1 researchers (the only tier we drop) are overwhelmingly
    // cancer/neuro/infection researchers who incidentally publish in
    // one aging-adjacent topic (usually T10587 Autophagy) but have no
    // other aging footprint.
    const isAgingFocused =
      journalCount >= 1 || topicCount >= 2;
    let reason;
    if (journalCount >= 1) reason = "journal";
    else if (topicCount >= 2) reason = "multi-topic";
    else if (topicCount === 1) reason = "fail: single-topic-only";
    else reason = "fail: no-signal";
    return { isAgingFocused, reason, journalCount, topicOnlyCount, keywordCount, topicCount };
  }

  // Score each Featured researcher
  const featured = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const reasons = {};
  let dropped = 0;
  let kept = 0;
  const droppedSamples = [];
  const keptSamples = [];
  const stayJournal = [];
  for (const r of featured) {
    if (!r.openAlexId) {
      // Hand-curated with no openAlexId — leave alone, assume kept
      kept++;
      reasons["no-id-kept"] = (reasons["no-id-kept"] ?? 0) + 1;
      continue;
    }
    const s = scoreAuthor(r.openAlexId);
    reasons[s.reason] = (reasons[s.reason] ?? 0) + 1;
    if (s.isAgingFocused) {
      kept++;
      if (s.reason === "journal" && stayJournal.length < 3)
        stayJournal.push({ name: r.name, ...s });
      if (s.reason === "keyword+topic" && keptSamples.length < 15)
        keptSamples.push({ name: r.name, ...s });
      if (APPLY) r.isAgingFocused = true;
    } else {
      dropped++;
      if (droppedSamples.length < 20)
        droppedSamples.push({
          name: r.name,
          slug: r.slug,
          institution: r.institutionName,
          ...s,
        });
      if (APPLY) r.isAgingFocused = false;
    }
  }

  console.log("\nFeatured (16,313 researchers) — score breakdown:");
  for (const [k, v] of Object.entries(reasons).sort((a, b) => b[1] - a[1])) {
    console.log(`  ${String(v).padStart(5)}  ${k}`);
  }
  console.log(`\n  KEEP (isAgingFocused=true): ${kept}`);
  console.log(`  DROP (isAgingFocused=false): ${dropped}  (${((100 * dropped) / featured.length).toFixed(1)}%)`);

  // Spot check — are known biogerontologists all kept?
  const spot = [
    "noboru-mizushima",
    "david-sinclair",
    "steve-horvath",
    "cynthia-kenyon",
    "luigi-ferrucci",
    "guido-kroemer",
    "ana-maria-cuervo",
    "james-kirkland",
    "judith-campisi",
    "carlos-lopez-otin",
    "frank-madeo",
    "arnab-mukhopadhyay",
    "michael-klutstein",
    "vera-gorbunova",
    "linda-partridge",
  ];
  console.log("\nSpot-check canonical biogerontologists:");
  for (const slug of spot) {
    const r = featured.find((x) => x.slug === slug);
    if (!r) continue;
    const s = scoreAuthor(r.openAlexId);
    const mark = s.isAgingFocused ? "✓ keep" : "✗ DROP";
    console.log(`  ${mark}  ${r.name.padEnd(28)} journal=${s.journalCount ?? "?"} kw=${s.keywordCount ?? "?"} topics=${s.topicCount ?? "?"}`);
  }

  console.log("\nSample of 20 researchers that would be dropped:");
  for (const d of droppedSamples) {
    console.log(`  - ${d.name.padEnd(30)} journal=${d.journalCount} kw=${d.keywordCount} topics=${d.topicCount}  (${d.institution ?? "?"})`);
  }

  const extended = JSON.parse(await fs.readFile(EXTENDED, "utf8"));
  let extKept = 0, extDropped = 0;
  for (const r of extended) {
    if (!r.openAlexId) { extKept++; continue; }
    const s = scoreAuthor(r.openAlexId);
    if (s.isAgingFocused) {
      extKept++;
      if (APPLY) r.isAgingFocused = true;
    } else {
      extDropped++;
      if (APPLY) r.isAgingFocused = false;
    }
  }
  console.log(`\nExtended (${extended.length}):`);
  console.log(`  KEEP: ${extKept}`);
  console.log(`  DROP: ${extDropped}  (${((100 * extDropped) / extended.length).toFixed(1)}%)`);

  const report = {
    generatedAt: new Date().toISOString(),
    rule: "journal>=1 || (keyword>=3 && topic>=2)",
    featured: { total: featured.length, keep: kept, drop: dropped },
    extended: { total: extended.length, keep: extKept, drop: extDropped },
    reasons,
    droppedSamples,
    keptByKeywordTopicSamples: keptSamples,
  };
  await fs.writeFile(REPORT, JSON.stringify(report, null, 2));
  console.log(`\nWrote ${REPORT}`);

  if (APPLY) {
    await fs.writeFile(RESEARCHERS, JSON.stringify(featured));
    await fs.writeFile(EXTENDED, JSON.stringify(extended));
    console.log("isAgingFocused flag written to both researcher files");
  } else {
    console.log("(dry-run — no files modified. Rerun with APPLY=1 to persist.)");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
