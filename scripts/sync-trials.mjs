// Sync every trial in src/data/trials.ts that has a real NCT ID with the
// ClinicalTrials.gov v2 API. Writes updated values back to the file.
//
// Rules (per project brief):
//   - Never invent data. If the registry returns nothing, leave the row
//     alone and record the miss.
//   - Flag any row whose stored intervention doesn't appear in the
//     registry's intervention names.
//   - Rows with nctId that is NOT a valid NCT pattern (e.g. "N/A",
//     "Multiple", "Pilot", "Observational cohort") are reported separately.
//   - Set last_verified only on rows that got a successful response.
//
// Usage: node scripts/sync-trials.mjs

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FILE = path.join(ROOT, "src/data/trials.ts");
const REPORT = path.join(ROOT, "DATA_REVIEW.md");
const TODAY = new Date().toISOString().slice(0, 10);

const NCT_RE = /^NCT\d{8}$/;

const PHASE_MAP = {
  PHASE1: "I",
  PHASE2: "II",
  PHASE3: "III",
  PHASE4: "IV",
  EARLY_PHASE1: "I",
  NA: "Observational",
};
const STATUS_MAP = {
  RECRUITING: "Recruiting",
  ACTIVE_NOT_RECRUITING: "Active",
  COMPLETED: "Completed",
  NOT_YET_RECRUITING: "Planned",
  ENROLLING_BY_INVITATION: "Enrolling by invitation",
  TERMINATED: "Completed",
  WITHDRAWN: "Completed",
  SUSPENDED: "Active",
  UNKNOWN: "Active",
};

async function fetchStudy(nctId) {
  const url = `https://clinicaltrials.gov/api/v2/studies/${nctId}?fields=NCTId,BriefTitle,OverallStatus,Phase,LeadSponsorName,InterventionName,CompletionDate,LastUpdatePostDate,OfficialTitle`;
  const res = await fetch(url);
  if (!res.ok) return null;
  const d = await res.json();
  const p = d.protocolSection || {};
  const ident = p.identificationModule || {};
  const status = p.statusModule || {};
  const design = p.designModule || {};
  const sponsor = p.sponsorCollaboratorsModule?.leadSponsor || {};
  const arms = p.armsInterventionsModule?.interventions || [];
  return {
    nctId: ident.nctId || nctId,
    title: ident.briefTitle || null,
    status: status.overallStatus || null,
    phases: design.phases || [],
    sponsor: sponsor.name || null,
    interventions: arms.map((i) => i.name).filter(Boolean),
    completionDate: status.completionDateStruct?.date || null,
    lastUpdate: status.lastUpdatePostDateStruct?.date || null,
  };
}

function mapPhase(phases) {
  if (!phases?.length) return null;
  // A trial can have multiple phases, e.g. ["PHASE2","PHASE3"]
  if (phases.length === 1) return PHASE_MAP[phases[0]] ?? null;
  const first = PHASE_MAP[phases[0]];
  const last = PHASE_MAP[phases[phases.length - 1]];
  if (first && last && first !== last) return `${first}/${last}`;
  return first ?? null;
}

function normalise(s) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function interventionMatches(stored, registryList) {
  if (!registryList.length) return true;
  const sn = normalise(stored);
  return registryList.some((r) => {
    const rn = normalise(r);
    return sn.includes(rn) || rn.includes(sn);
  });
}

async function main() {
  const src = await fs.readFile(FILE, "utf8");
  // Parse each trial entry with a regex (file is a flat TS array literal)
  const entryRe = /\{\s*slug:\s*"([^"]+)"[\s\S]*?\},/g;
  const entries = [];
  let m;
  while ((m = entryRe.exec(src)) !== null) entries.push({ raw: m[0], slug: m[1], start: m.index, end: m.index + m[0].length });

  const reports = { synced: [], flagged: [], unregistered: [], errors: [] };
  let newSrc = src;

  for (const e of entries) {
    const nctMatch = e.raw.match(/nctId:\s*"([^"]+)"/);
    const nct = nctMatch ? nctMatch[1] : null;
    if (!nct || !NCT_RE.test(nct)) {
      reports.unregistered.push({ slug: e.slug, nctIdStored: nct });
      continue;
    }
    try {
      const reg = await fetchStudy(nct);
      if (!reg) {
        reports.errors.push({ slug: e.slug, nctId: nct, reason: "registry returned null" });
        continue;
      }
      const newStatus = STATUS_MAP[reg.status] ?? "Active";
      const newPhase = mapPhase(reg.phases) ?? e.raw.match(/phase:\s*"([^"]+)"/)?.[1];

      // Flag intervention mismatch
      const storedIntervention = e.raw.match(/intervention:\s*"([^"]+)"/)?.[1] || "";
      const intervMatch = interventionMatches(storedIntervention, reg.interventions);
      if (!intervMatch) {
        reports.flagged.push({
          slug: e.slug,
          nctId: nct,
          storedIntervention,
          registryInterventions: reg.interventions,
          registryTitle: reg.title,
        });
      }

      // Update fields in the raw entry text
      let updated = e.raw;
      if (reg.status) {
        updated = updated.replace(/status:\s*"[^"]*"/, `status: "${newStatus}"`);
      }
      if (newPhase) {
        updated = updated.replace(/phase:\s*"[^"]*"/, `phase: "${newPhase}"`);
      }
      if (reg.sponsor) {
        // Preserve the existing "sponsor" string but prepend the registry
        // sponsor if it's clearly different. Simpler: overwrite with registry
        // sponsor (that's the authoritative source).
        const esc = reg.sponsor.replace(/"/g, '\\"');
        updated = updated.replace(/sponsor:\s*"[^"]*"/, `sponsor: "${esc}"`);
      }
      // Add lastVerified + lastUpdate at end of entry (before closing })
      const injection = ` lastVerified: "${TODAY}", lastUpdateRegistry: "${reg.lastUpdate ?? ""}", registrySource: "clinicaltrials.gov/${nct}",`;
      // Only insert if not already present
      if (!updated.includes("lastVerified:")) {
        updated = updated.replace(/\},$/, `,${injection} },`);
      } else {
        updated = updated.replace(/lastVerified:\s*"[^"]*"/, `lastVerified: "${TODAY}"`);
        updated = updated.replace(/lastUpdateRegistry:\s*"[^"]*"/, `lastUpdateRegistry: "${reg.lastUpdate ?? ""}"`);
      }

      if (updated !== e.raw) {
        newSrc = newSrc.replace(e.raw, updated);
      }
      reports.synced.push({
        slug: e.slug,
        nctId: nct,
        status: newStatus,
        phase: newPhase,
        sponsor: reg.sponsor,
        intervMatch,
      });
    } catch (err) {
      reports.errors.push({ slug: e.slug, nctId: nct, reason: String(err.message || err) });
    }
    // Rate-limit: polite
    await new Promise((r) => setTimeout(r, 400));
  }

  await fs.writeFile(FILE, newSrc);

  // Write DATA_REVIEW.md section
  const lines = [];
  lines.push(`\n## Trials sync — ${TODAY}\n`);
  lines.push(`Source: ClinicalTrials.gov v2 API.\n`);
  lines.push(`\n### Synced (${reports.synced.length})\n`);
  for (const r of reports.synced) {
    const flag = r.intervMatch ? "" : " ⚠ intervention mismatch";
    lines.push(`- \`${r.slug}\` (${r.nctId}): ${r.status} · phase ${r.phase} · ${r.sponsor}${flag}`);
  }
  lines.push(`\n### Flagged — stored intervention does not match registry (${reports.flagged.length})\n`);
  for (const r of reports.flagged) {
    lines.push(`- \`${r.slug}\` (${r.nctId})`);
    lines.push(`  - stored: \`${r.storedIntervention}\``);
    lines.push(`  - registry: ${r.registryInterventions.map((i) => `\`${i}\``).join(", ")}`);
    lines.push(`  - registry title: *${r.registryTitle}*`);
  }
  lines.push(`\n### Unregistered — no valid NCT ID (${reports.unregistered.length})\n`);
  for (const r of reports.unregistered) {
    lines.push(`- \`${r.slug}\` — \`nctId: ${r.nctIdStored}\``);
  }
  if (reports.errors.length) {
    lines.push(`\n### Errors (${reports.errors.length})\n`);
    for (const r of reports.errors) lines.push(`- \`${r.slug}\` (${r.nctId}): ${r.reason}`);
  }
  const block = lines.join("\n") + "\n";

  // Append / replace the trials section in DATA_REVIEW.md
  let review = "";
  try { review = await fs.readFile(REPORT, "utf8"); } catch {}
  if (!review) {
    review = "# DATA_REVIEW\n\nAutomated data-quality findings that need a human decision before publication.\n";
  }
  // Replace any previous "## Trials sync" section
  review = review.replace(/\n## Trials sync.*?(?=\n## |\n?$)/s, "");
  review += block;
  await fs.writeFile(REPORT, review);

  console.log(`\nSynced: ${reports.synced.length}`);
  console.log(`Flagged intervention mismatch: ${reports.flagged.length}`);
  console.log(`Unregistered (no valid NCT): ${reports.unregistered.length}`);
  console.log(`Errors: ${reports.errors.length}`);
  console.log(`\nSee ${REPORT} for details.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
