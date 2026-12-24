// Fetch aging-relevant jobs from public ATS feeds. Writes
// src/data/jobs.json. Cron'd weekly.
//
// Sources (public, legal, structured):
//   Greenhouse: Altos Labs, Calico, NewLimit
//   Lever:      Retro Biosciences
//
// Classifier: keyword filter on title + description + department.
// Deliberately lenient — longevity biotech's whole job catalog is
// aging-relevant by construction; we don't filter inside Altos.
// For broader sources (future Euraxess / Nature Careers) a classifier
// is needed.
//
// Freshness: every run replaces the file. Each job has postedAt.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "src/data/jobs.json");

// Each company gets listings included wholesale — they're explicitly
// aging/longevity companies. For non-aging sources (future Euraxess
// or Nature Careers) we'd apply the keyword filter.
const GREENHOUSE_COMPANIES = [
  { slug: "altoslabs", name: "Altos Labs", site: "https://altoslabs.com" },
  { slug: "calicolabs", name: "Calico Life Sciences", site: "https://www.calicolabs.com" },
  { slug: "newlimit", name: "NewLimit", site: "https://www.newlimit.com" },
];

const LEVER_COMPANIES = [
  { slug: "retro", name: "Retro Biosciences", site: "https://retro.bio" },
];

// Career-stage classifier — applied in order, first match wins.
function classifyJob(title) {
  const t = title.toLowerCase();
  if (/\bintern\b|internship/.test(t)) return "intern";
  if (/\bph\.?d\b|doctoral candidate|doctoral program/.test(t)) return "phd";
  if (/postdoc|post-doc|postdoctoral/.test(t)) return "postdoc";
  if (/research associate|lab associate/.test(t)) return "research-associate";
  if (/technician|technologist|animal care|lab tech/.test(t)) return "technician";
  if (/principal scientist|staff scientist|senior scientist|principal researcher|principal investigator|group lead|group leader/.test(t))
    return "senior-scientist";
  if (/\bdirector|head of|vp\b|vice president|executive|chief|cto|ceo|coo|cso/.test(t))
    return "director";
  if (/engineer|software|cloud platform|ml research/.test(t)) return "engineering";
  if (/\bscientist\b|researcher\b/.test(t)) return "scientist";
  if (/manager|operations|regulatory|clinical trial|analyst|coordinator|specialist|marketing|affairs|recruiter|assistant|administrator/.test(t))
    return "operations";
  if (/general interest|open application|talent community|join our team|expression of interest/.test(t))
    return "other";
  return "other";
}

export const JOB_TYPES = [
  { key: "phd", label: "PhD" },
  { key: "postdoc", label: "Postdoc" },
  { key: "intern", label: "Intern" },
  { key: "research-associate", label: "Research Associate" },
  { key: "scientist", label: "Scientist" },
  { key: "senior-scientist", label: "Senior / Principal Scientist" },
  { key: "director", label: "Director / Leadership" },
  { key: "engineering", label: "Engineering" },
  { key: "technician", label: "Technician" },
  { key: "operations", label: "Operations / Clinical / Regulatory" },
  { key: "other", label: "Other" },
];

function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchGreenhouse(co) {
  const url = `https://boards-api.greenhouse.io/v1/boards/${co.slug}/jobs?content=true`;
  const r = await fetch(url);
  if (!r.ok) {
    console.error(`  ${co.slug}: HTTP ${r.status}`);
    return [];
  }
  const data = await r.json();
  return (data.jobs || []).map((j) => {
    const location =
      j.location?.name ||
      (j.offices || []).map((o) => o.name).join(", ") ||
      "Unspecified";
    return {
      id: `greenhouse-${co.slug}-${j.id}`,
      title: j.title,
      type: classifyJob(j.title),
      companyName: co.name,
      companySite: co.site,
      source: "Greenhouse",
      department:
        (j.departments || []).map((d) => d.name).join(" / ") || null,
      location,
      locationType: /remote/i.test(location) ? "remote" : null,
      url: j.absolute_url,
      postedAt: j.updated_at || j.first_published || null,
      summary: stripHtml(j.content || "").slice(0, 260),
    };
  });
}

async function fetchLever(co) {
  const url = `https://api.lever.co/v0/postings/${co.slug}?mode=json`;
  const r = await fetch(url);
  if (!r.ok) {
    console.error(`  ${co.slug}: HTTP ${r.status}`);
    return [];
  }
  const data = await r.json();
  return (data || []).map((j) => {
    const location =
      j.categories?.location ||
      j.categories?.allLocations?.[0] ||
      "Unspecified";
    return {
      id: `lever-${co.slug}-${j.id}`,
      title: j.text,
      type: classifyJob(j.text),
      companyName: co.name,
      companySite: co.site,
      source: "Lever",
      department: j.categories?.team || j.categories?.department || null,
      location,
      locationType:
        j.categories?.commitment === "Remote" || /remote/i.test(location)
          ? "remote"
          : null,
      url: j.hostedUrl,
      postedAt: j.createdAt ? new Date(j.createdAt).toISOString() : null,
      summary: stripHtml(
        j.descriptionPlain || j.description || ""
      ).slice(0, 260),
    };
  });
}

function dedupe(jobs) {
  const seen = new Set();
  const out = [];
  for (const j of jobs) {
    const key = `${j.companyName}::${j.title}::${j.location}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(j);
  }
  return out;
}

async function main() {
  const all = [];

  console.log("Fetching Greenhouse feeds…");
  for (const co of GREENHOUSE_COMPANIES) {
    const jobs = await fetchGreenhouse(co);
    console.log(`  ${co.name}: ${jobs.length} jobs`);
    all.push(...jobs);
  }

  console.log("Fetching Lever feeds…");
  for (const co of LEVER_COMPANIES) {
    const jobs = await fetchLever(co);
    console.log(`  ${co.name}: ${jobs.length} jobs`);
    all.push(...jobs);
  }

  const deduped = dedupe(all);
  deduped.sort((a, b) => {
    const da = a.postedAt ? Date.parse(a.postedAt) : 0;
    const db = b.postedAt ? Date.parse(b.postedAt) : 0;
    return db - da;
  });

  const meta = {
    fetchedAt: new Date().toISOString(),
    sources: {
      greenhouse: GREENHOUSE_COMPANIES.length,
      lever: LEVER_COMPANIES.length,
    },
    total: deduped.length,
  };
  await fs.writeFile(OUT, JSON.stringify({ meta, jobs: deduped }, null, 0));
  console.log(`\nWrote ${deduped.length} jobs to ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
