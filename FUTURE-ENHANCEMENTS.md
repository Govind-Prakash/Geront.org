# Future Enhancements

Deferred work, scoped and noted so sessions can pick them up without re-deriving the plan.

---

## Rich LLM classification (next refresh cycle)

### Context

Current LLM classifier (Gemini 2.5 Flash Lite + Haiku 4.5, see
`scripts/llm-classify-aging-focus.mjs`) sends ~2,700 input tokens per
researcher (15 papers × title + 400-char abstract) and extracts only a
binary `isAgingFocused` + confidence + one-line reason. The abstracts
are already paid for; the output is undersized relative to input cost.

Each researcher's abstract bundle is cached locally under
`scripts/researcher-abstracts/<slug>.json` (gitignored, ~1 GB total,
regenerable from `scripts/fetch-researcher-abstracts.mjs` +
`scripts/fetch-researcher-recent-papers.mjs`).

### What to extract (next version of the classifier prompt)

In one LLM call per researcher, ask for:

1. **`isAgingFocused`** (existing) — bool + confidence + reason
2. **`bio`** — 2-3 sentence biography grounded strictly in their abstracts.
   Example: *"Yonatan Savir is a biophysicist at Technion studying enzyme
   evolution and quantitative biology; recent work includes aging of the
   corneal epithelium and ovarian immune aging."*
   - Currently only ~150 of 16k researchers have bios (geroind-curated).
   - **Highest user-value add.**
3. **`interventions[]`** — controlled vocabulary of ~20 known aging interventions
   the researcher works on. Vocabulary (pick zero to five):
   `rapamycin, metformin, caloric-restriction, intermittent-fasting,
   senolytics, NAD+, nicotinamide-riboside, resveratrol, spermidine,
   17a-estradiol, acarbose, GLP-1, SGLT2, HBOT, epigenetic-reprogramming,
   partial-reprogramming, gene-therapy, stem-cell-therapy, parabiosis,
   plasma-exchange`.
   - Enables faceted queries: "who works on rapamycin?"
4. **`primaryTissue`** — single value from controlled list:
   `brain, muscle, cardiovascular, metabolic, immune, reproductive, skin,
   bone, gut, liver, kidney, eye, pan-tissue, multi-tissue`.
   - Enables tissue-focus facet on `/researchers`.

### Things we considered and rejected for LLM extraction

| Signal | Why rejected |
|---|---|
| Hallmarks of Aging multi-label | Overlaps too much with existing `niches` field; adds complexity with marginal lift |
| Research style (computational/wet-lab/clinical) | Can derive better from paper counts + author positions in OpenAlex data; LLM guesses from abstracts are noisier |
| Skeptic/contrarian signal | Hard to validate, most researchers aren't one |
| Disease focus | Overlaps with existing niches |
| Lab independence | Already computable from OpenAlex `authorships[].author_position` statistics — more reliable than inferring from abstract text |

### Things to pull from OpenAlex instead of LLM (don't waste abstract tokens on these)

- **Co-author / collaboration graph** — OpenAlex returns author lists directly.
  Pull from existing `scripts/aging-works/*.jsonl` + topic-crawl files
  without any additional API cost. Would feed a `/researchers/[slug]/network`
  visualization.
- **PI / lab-head classification** — compute from
  `recentPos.last / (first + middle + last)` ratio (already done in
  `aging-authors-raw.json`; just needs persistence to the public record).
- **Career stage proxy** — career-span years + first-author ratio.
  Already partially derived; formalize.
- **Model organism (better than LLM)** — OpenAlex MeSH tags on papers
  usually indicate model organism more reliably than abstract keyword
  matching. Only fall back to LLM when MeSH is missing.
- **Citation velocity / rising-star signal** — derive from cite counts
  over time windows; no LLM needed.

### Cost estimate

- Per-researcher Gemini 3.5 Flash Lite with richer prompt:
  - Input: ~2,700 tokens × $0.075/M = $0.0002
  - Output: ~400 tokens × $0.30/M = $0.00012
  - **Total: ~$0.00032 per researcher**
- Full 16,313 researchers: **~$5.20 one-time**
- Hallmarks + style + other low-value extras would push output to ~800 tokens
  and roughly 2× the cost for marginal signal

### Design discipline for the rich-prompt rewrite

1. **Validate on 20 researchers first.** Hand-check that bios are
   grounded, interventions list is accurate, tissue classification is
   right. Cost of validation: ~$0.01.
2. **One call per researcher, all fields at once.** Don't do multiple
   passes — expensive and inconsistent.
3. **Use JSON schema / structured output.** Both Gemini and Haiku support
   `response_schema` / `response_mime_type: application/json`; use it to
   force valid structure.
4. **Controlled vocabularies, not free text.** Interventions and tissue
   should be enums, not strings. Avoids "Rapamycin" vs "rapamycin" vs
   "sirolimus" fragmentation.
5. **Clear "none" handling.** If a researcher doesn't work on any listed
   intervention, output empty array. If tissue is ambiguous, use
   `multi-tissue`.
6. **Keep the existing binary verdict for back-compat.** New fields are
   additive; `isAgingFocused` still runs as the primary filter.

### Trigger for doing this work

Recommended cadence: quarterly refresh of the full dataset. New
researchers added via pipeline updates; existing re-classified to
capture evolving research programs. Each refresh:

1. Re-crawl aging works + topic works from OpenAlex
2. Re-run `recompute-aging-paper-count.mjs`
3. Re-run `fetch-researcher-abstracts.mjs` (top-cited) +
   `fetch-researcher-recent-papers.mjs` (recent)
4. **Re-run classifier with rich schema** ← this task
5. Regenerate `researchers-list.json` slim bundle
6. Deploy

### Related UI work (post-classification)

After rich fields land:

- `/researchers` filter sidebar: add **Primary tissue** facet
- `/researchers` filter sidebar: add **Interventions** facet (multi-select)
- Researcher profile page: show **Short bio** from LLM, labeled with `bio-source: geront-llm`
- `/topics/[slug]` landing pages: show "top researchers studying X intervention" sections
- `/rank` score formula: unchanged; this doesn't alter rankings

### Open questions for whoever picks this up

- Should the LLM-generated bio be shown as-is or hand-moderated before display? (Risk: subtle hallucination on edge cases.) Suggested: show with a small "auto-generated from publications" label, provide a one-click "report bio error" link.
- How to handle researchers whose research program shifted mid-career? (E.g., someone who was cancer-autophagy for 10y and pivoted to aging-autophagy in 2022.) Suggested: trust the mixed-sample design (10 cited + 5 recent) to catch this; bio should reflect "recent focus is X" when years differ substantively.
- Should "controlled vocabulary" interventions be user-editable via the ORCID-claim path? (Future Phase 2 feature.) Suggested: yes, once claim flow exists.

---

## Other deferred items (not yet scoped)

- **Academic job sources** — Euraxess, Nature Careers, jobs.ac.uk are
  Cloudflare-blocked / deprecated-RSS. See `/methodology/jobs` Chapter 3
  for documented reality. Revisit with Path D (Science Careers RSS +
  hand-curated).
- **Discovery expansion** — `scripts/stage2-discover-new-researchers.mjs`
  found 44k candidates via keyword searches but top hits are social
  gerontologists + policy writers (overbroad). Needs quality filter
  before merging. Also has phrase-search encoding bug
  (`"cellular senescence"` returns 0).
- **Reproductive aging topic re-pull** — currently derived via niche
  classifier from titles. Could crawl OpenAlex T13106 ("Ovarian Aging")
  directly for better coverage.
- **Year-over-year rank snapshots** — `/rank` has the UI for
  rank-change arrows but no prior-year snapshot committed. First
  snapshot on Dec 31 will activate the feature.
- **Co-researcher graph** — see "Pull from OpenAlex" section above.
- **ORCID "Claim your profile" OAuth flow** — Phase 2 per PLAN.md.
  Required for researcher-editable bios, open-to-collaboration flag,
  contact preferences.

---

## Shipped items (no longer deferred)

- ✅ `/rank` with 4 views (Lifetime, 5-Year, 2025, In Memoriam)
- ✅ `/researchers` with faceted filtering + sort options
- ✅ `/institutes` with exact OpenAlex ID matching (83 of 220 verified)
- ✅ Jobs v0 — 4 biotech ATS feeds with career-stage classifier
- ✅ LLM classification for 100% of Featured with `agingFocusSource`
  annotation (binary verdict, to be enriched per above)
- ✅ Methodology Chapter 1/2/3 covering selection, ranking, jobs
