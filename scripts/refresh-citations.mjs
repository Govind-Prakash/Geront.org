// Batch-refresh citedBy + pubCount from OpenAlex for every researcher
// that has an openAlexId. Writes back to researchers-data.json and
// researchers-extended.json.
//
// Uses OpenAlex /authors?filter=openalex:A1|A2|... with 50 IDs per
// request. ~5 req/sec = well under the 10/sec limit.
//
// Stamps a `lastCitationVerified` ISO date so stale values can be
// detected later. Logs deltas and flags decreases (likely wrong-author
// matches or OpenAlex data corrections).
//
// Resilience:
//   - 30s per-request timeout (AbortController)
//   - Checkpoint save every 100 batches → safe to interrupt
//   - Resume: re-run skips anything already stamped TODAY
//
// Usage:
//   node scripts/refresh-citations.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MAILTO = "hello@geront.org";
const BATCH_SIZE = 50;
const DELAY_MS = 200;
const FETCH_TIMEOUT_MS = 30_000;
const SAVE_EVERY_BATCHES = 100;
// Skip records refreshed within this window. Lets a crashed run resume
// without re-doing everything; and daily cron jobs don't thrash the API.
const SKIP_IF_VERIFIED_WITHIN_DAYS = 3;
const TODAY = new Date().toISOString().slice(0, 10);
const SKIP_CUTOFF = new Date(Date.now() - SKIP_IF_VERIFIED_WITHIN_DAYS * 86400_000)
  .toISOString()
  .slice(0, 10);

const FILES = [
  { path: path.join(ROOT, "src/data/researchers-data.json"), label: "featured" },
  { path: path.join(ROOT, "src/data/researchers-extended.json"), label: "extended" },
];

async function main() {
  const summary = {};
  for (const f of FILES) {
    summary[f.label] = await refreshFile(f.path, f.label);
  }
  console.log("\n=== OVERALL SUMMARY ===");
  for (const [label, s] of Object.entries(summary)) {
    console.log(`${label}: updated ${s.updated} · unchanged ${s.unchanged} · decreased ${s.decreased} · missed ${s.missed} · total-with-id ${s.total}`);
  }
}

async function refreshFile(filePath, label) {
  console.log(`\n[${label}] reading ${filePath}...`);
  const arr = JSON.parse(await fs.readFile(filePath, "utf8"));
  // Resume: skip researchers already verified today
  const isFresh = (r) => r.lastCitationVerified && r.lastCitationVerified >= SKIP_CUTOFF;
  const needsRefresh = (r) => r.openAlexId && !isFresh(r);
  const toFetch = arr.filter(needsRefresh);
  const alreadyDone = arr.filter((r) => r.openAlexId && isFresh(r)).length;
  console.log(`[${label}] ${toFetch.length.toLocaleString()} to fetch · ${alreadyDone.toLocaleString()} fresh (verified since ${SKIP_CUTOFF}) · ${(arr.length - toFetch.length - alreadyDone).toLocaleString()} without openAlexId`);

  const batches = [];
  for (let i = 0; i < toFetch.length; i += BATCH_SIZE) {
    batches.push(toFetch.slice(i, i + BATCH_SIZE));
  }
  console.log(`[${label}] ${batches.length.toLocaleString()} batches of up to ${BATCH_SIZE}`);

  let updated = 0, unchanged = 0, decreased = 0, missed = 0;
  const decreases = [];
  const gains = [];

  for (let bi = 0; bi < batches.length; bi++) {
    const batch = batches[bi];
    const ids = batch.map((r) => r.openAlexId).join("|");
    const url = `https://api.openalex.org/authors?filter=openalex:${ids}&per-page=${BATCH_SIZE}&mailto=${MAILTO}`;

    let data;
    for (let retry = 0; retry < 3; retry++) {
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
      try {
        const res = await fetch(url, { signal: ctrl.signal });
        clearTimeout(to);
        if (!res.ok) {
          if (res.status === 429 || res.status >= 500) {
            await new Promise((r) => setTimeout(r, 2000 * (retry + 1)));
            continue;
          }
          console.warn(`[${label}] batch ${bi} HTTP ${res.status}`);
          break;
        }
        data = await res.json();
        break;
      } catch (e) {
        clearTimeout(to);
        console.warn(`[${label}] batch ${bi} error: ${e.message}, retry ${retry + 1}`);
        await new Promise((r) => setTimeout(r, 2000 * (retry + 1)));
      }
    }
    if (!data) { missed += batch.length; continue; }

    const byId = new Map();
    for (const a of data.results || []) {
      const id = a.id?.split("/").pop();
      if (id) byId.set(id, a);
    }

    for (const r of batch) {
      const author = byId.get(r.openAlexId);
      if (!author) { missed++; continue; }
      const newCited = author.cited_by_count || 0;
      const newWorks = author.works_count || 0;
      const oldCited = r.citedBy || 0;
      const oldWorks = r.pubCount || 0;
      const delta = newCited - oldCited;

      if (delta < 0) {
        decreased++;
        decreases.push({ slug: r.slug, name: r.name, old: oldCited, new: newCited });
      }
      if (delta === 0 && newWorks === oldWorks) {
        unchanged++;
      } else {
        updated++;
        if (delta > 0) gains.push({ slug: r.slug, name: r.name, delta });
      }
      r.citedBy = newCited;
      r.pubCount = newWorks;
      r.lastCitationVerified = TODAY;
    }

    if ((bi + 1) % 50 === 0 || bi === batches.length - 1) {
      console.log(`[${label}] ${bi + 1}/${batches.length} · upd ${updated} · unch ${unchanged} · dec ${decreased} · miss ${missed}`);
    }
    // Periodic save so a hang / interrupt doesn't lose hours of work.
    // Resume on next run via lastCitationVerified===today skip.
    if ((bi + 1) % SAVE_EVERY_BATCHES === 0) {
      const tmp = filePath + ".tmp";
      await fs.writeFile(tmp, JSON.stringify(arr));
      await fs.rename(tmp, filePath);
      console.log(`[${label}] checkpoint saved at batch ${bi + 1}`);
    }
    if (DELAY_MS) await new Promise((r) => setTimeout(r, DELAY_MS));
  }

  console.log(`\n[${label}] FINAL: ${updated} updated · ${unchanged} unchanged · ${decreased} decreased · ${missed} missed`);
  if (decreases.length) {
    console.log(`\n[${label}] decreases (first 15 — flag for review, possibly wrong-author match):`);
    decreases.slice(0, 15).forEach((d) => console.log(`  ${d.slug} (${d.name}): ${d.old.toLocaleString()} → ${d.new.toLocaleString()}`));
  }
  gains.sort((a, b) => b.delta - a.delta);
  if (gains.length) {
    console.log(`\n[${label}] top 10 citation gains:`);
    gains.slice(0, 10).forEach((d) => console.log(`  +${d.delta.toLocaleString()}  ${d.slug} (${d.name})`));
  }

  const tmp = filePath + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(arr));
  await fs.rename(tmp, filePath);
  console.log(`[${label}] wrote ${filePath}`);

  return { updated, unchanged, decreased, missed, total: toFetch.length };
}

main().catch((e) => { console.error(e); process.exit(1); });
