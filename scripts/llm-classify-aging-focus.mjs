// LLM-classify each researcher as aging-focused or not, based on their
// top-10 paper titles + abstracts. Overwrites isAgingFocused + writes
// agingFocusReason (short LLM-provided rationale) for audit.
//
// Reads from scripts/researcher-abstracts/<slug>.json (produced by
// fetch-researcher-abstracts.mjs).
//
// Backend auto-detected from env vars, in priority order:
//   GEMINI_API_KEY     → Gemini 2.5 Flash  (~$1.70 total)
//   DEEPSEEK_API_KEY   → DeepSeek V3.5     (~$2.90 total)
//   ANTHROPIC_API_KEY  → Claude Haiku 4.5  (~$19 total)
//   OLLAMA_HOST set    → Local Llama 3.1 8B (~$0, ~2-4h)
//
// Resumable: skips researchers already classified with a cached verdict
// in scripts/llm-classifications.json.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const RESEARCHERS = path.join(ROOT, "src/data/researchers-data.json");
const ABSTRACTS_DIR = path.join(__dirname, "researcher-abstracts");
const CACHE = path.join(__dirname, "llm-classifications.json");

const APPLY = process.env.APPLY === "1";
const BATCH_SIZE = Number(process.env.BATCH_SIZE || 5);
const DELAY_MS = Number(process.env.DELAY_MS || 100);

const PROMPT = (name, papers) => `You are classifying whether a researcher belongs in an aging-research directory. The directory covers biogerontology broadly: basic biology of aging, clinical aging research, AND mechanism researchers whose work has demonstrated links to aging phenotypes.

IN SCOPE — these researchers belong in the directory:
(a) Direct aging biologists — studies lifespan, healthspan, age-related decline, senescent cells, aging biomarkers, longevity interventions (senolytics, rapamycin, caloric restriction, NAD+, epigenetic clocks).
(b) Clinical / epidemiological aging research — longitudinal aging cohorts (e.g., BLSA, Framingham, UK Biobank aging), geriatric syndromes framed as aging research, aging biomarker trials, NIA-funded clinical aging research.
(c) Mechanism researchers with demonstrated aging-phenotype link — e.g., an autophagy researcher whose knockout models show premature aging in mice; a telomere researcher whose work directly addresses cellular senescence; a mitochondrial researcher who publishes on mitochondrial decline in aged tissue.

OUT OF SCOPE — these researchers do NOT belong:
- Pure mechanism biochemists whose work never addresses aging phenotypes directly (e.g., ubiquitin-proteasome structural biology without any aging-tissue work, even though proteostasis is a Hallmark of Aging).
- Cancer researchers studying senescence as tumor suppression, autophagy as cancer survival mechanism — unless they also publish on aging tissues/phenotypes.
- Neurodegeneration mechanism researchers (Alzheimer's, Parkinson's) focused on disease etiology rather than aging biology, unless framing their work explicitly as aging.
- Development / cell-biology researchers using C. elegans / Drosophila / yeast for behavior, development, or basic mechanism — unless studying aging specifically (lifespan, longevity mutants).
- Infection / immunity researchers who happen to study autophagy or senescence pathways.

Key distinction: the question is whether their RESEARCH PROGRAM addresses aging (either mechanism-with-aging-phenotype OR clinical aging OR direct aging biology). Foundational contribution to a mechanism cited by aging biology is NOT sufficient — the researcher themselves must have papers that study aging phenotypes, aging tissues, long-lived models, or aging interventions.

Researcher: ${name}
Top-cited papers (title + abstract excerpt):

${papers.map((p, i) => `${i + 1}. [${p.year}] ${p.title}${p.abstract ? "\n   " + p.abstract.slice(0, 400) : ""}`).join("\n\n")}

Classify. Respond in JSON only:
{"isAgingFocused": true | false, "confidence": "high" | "medium" | "low", "reason": "<one short sentence>"}`;

// --- Backend adapters ---------------------------------------------------

// Manual promise-race timeout that throws unconditionally after N seconds,
// even if undici's fetch silently stalls on a zombie TLS socket. AbortController
// alone is unreliable on certain network edge cases in Node.
function withHardTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`${label} hard-timeout after ${ms}ms`)), ms)
    ),
  ]);
}

async function callGemini(prompt) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`;
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 25000);
  try {
    const r = await withHardTimeout(
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0, responseMimeType: "application/json" },
        }),
        signal: controller.signal,
      }),
      30000,
      "Gemini fetch"
    );
    clearTimeout(tid);
    if (!r.ok) throw new Error(`Gemini ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await withHardTimeout(r.json(), 10000, "Gemini body");
    const text = j.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Gemini: empty response");
    return JSON.parse(text);
  } finally {
    clearTimeout(tid);
  }
}

async function callDeepSeek(prompt) {
  const r = await fetch("https://api.deepseek.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0,
      response_format: { type: "json_object" },
    }),
  });
  if (!r.ok) throw new Error(`DeepSeek ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  return JSON.parse(j.choices?.[0]?.message?.content ?? "{}");
}

async function callAnthropic(prompt) {
  const controller = new AbortController();
  const tid = setTimeout(() => controller.abort(), 25000);
  try {
    const r = await withHardTimeout(
      fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-haiku-4-5-20251001",
          max_tokens: 300,
          messages: [{ role: "user", content: prompt }],
        }),
        signal: controller.signal,
      }),
      30000,
      "Anthropic fetch"
    );
    clearTimeout(tid);
    if (!r.ok) throw new Error(`Anthropic ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await withHardTimeout(r.json(), 10000, "Anthropic body");
    const text = j.content?.[0]?.text ?? "";
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("Anthropic: no JSON in response");
    return JSON.parse(match[0]);
  } finally {
    clearTimeout(tid);
  }
}

async function callOllama(prompt) {
  const host = process.env.OLLAMA_HOST || "http://localhost:11434";
  const r = await fetch(`${host}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "llama3.1:8b",
      messages: [{ role: "user", content: prompt }],
      stream: false,
      format: "json",
      options: { temperature: 0 },
    }),
  });
  if (!r.ok) throw new Error(`Ollama ${r.status}`);
  const j = await r.json();
  return JSON.parse(j.message?.content ?? "{}");
}

function pickBackend() {
  if (process.env.GEMINI_API_KEY) return { name: "gemini-3.5-flash-lite", call: callGemini };
  if (process.env.DEEPSEEK_API_KEY) return { name: "deepseek-chat", call: callDeepSeek };
  if (process.env.ANTHROPIC_API_KEY) return { name: "claude-haiku-4-5", call: callAnthropic };
  if (process.env.OLLAMA_HOST) return { name: "llama3.1:8b (ollama)", call: callOllama };
  throw new Error(
    "No LLM backend. Set one of: GEMINI_API_KEY, DEEPSEEK_API_KEY, ANTHROPIC_API_KEY, OLLAMA_HOST"
  );
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function loadCache() {
  try {
    return JSON.parse(await fs.readFile(CACHE, "utf8"));
  } catch { return {}; }
}

async function main() {
  const backend = pickBackend();
  console.log(`Using backend: ${backend.name}`);

  const researchers = JSON.parse(await fs.readFile(RESEARCHERS, "utf8"));
  const cache = await loadCache();
  console.log(`${researchers.length} researchers, ${Object.keys(cache).length} already classified`);

  let done = 0, failed = 0, skipped = 0, noAbstracts = 0;

  async function classifyOne(r) {
    if (cache[r.slug]) { skipped++; return; }
    const abstractFile = path.join(ABSTRACTS_DIR, `${r.slug}.json`);
    let data;
    try {
      data = JSON.parse(await fs.readFile(abstractFile, "utf8"));
    } catch { noAbstracts++; return; }
    if (!data.papers || data.papers.length === 0) { noAbstracts++; return; }
    let verdict = null;
    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        verdict = await backend.call(PROMPT(r.name, data.papers));
        break;
      } catch (e) {
        lastErr = e;
        await sleep(2000 * (attempt + 1));
      }
    }
    if (verdict) {
      cache[r.slug] = {
        isAgingFocused: !!verdict.isAgingFocused,
        confidence: verdict.confidence ?? "unknown",
        reason: verdict.reason ?? "",
        at: new Date().toISOString(),
        backend: backend.name,
      };
      done++;
    } else {
      failed++;
      if (failed <= 10) console.error(`  [err] ${r.slug}: ${lastErr?.message}`);
    }
  }

  // Pre-filter: skip researchers already in cache without touching disk or
  // the API delay. This makes resume-from-cache near-instant instead of
  // taking 47 min when 7k entries are pre-cached.
  const todo = researchers.filter((r) => !cache[r.slug]);
  skipped = researchers.length - todo.length;
  console.log(`Pre-filtered: ${skipped} already cached, ${todo.length} to classify`);

  for (let i = 0; i < todo.length; i += BATCH_SIZE) {
    const batch = todo.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(classifyOne));
    if ((i + BATCH_SIZE) % 100 === 0 || i + BATCH_SIZE >= todo.length) {
      await fs.writeFile(CACHE, JSON.stringify(cache, null, 2));
      console.log(`  [${Math.min(i + BATCH_SIZE, todo.length)}/${todo.length}] done=${done} failed=${failed} no-abstr=${noAbstracts}`);
    }
    await sleep(DELAY_MS);
  }

  await fs.writeFile(CACHE, JSON.stringify(cache, null, 2));
  console.log(`\nClassified ${done} this run · total cached: ${Object.keys(cache).length}`);

  if (APPLY) {
    let applied = 0;
    for (const r of researchers) {
      const c = cache[r.slug];
      if (!c) continue;
      r.isAgingFocused = c.isAgingFocused;
      r.agingFocusReason = c.reason;
      applied++;
    }
    await fs.writeFile(RESEARCHERS, JSON.stringify(researchers));
    console.log(`Applied LLM verdicts to ${applied} researcher records.`);
  } else {
    console.log("(classifications cached but NOT applied. Rerun with APPLY=1 to write to researchers-data.json.)");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
