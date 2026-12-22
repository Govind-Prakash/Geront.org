# DATA_REVIEW

Automated data-quality findings that need a human decision before publication.

## Trials sync — 2026-12-20

Source: ClinicalTrials.gov v2 API.


### Synced (7)

- `pearl` (NCT04488601): Completed · phase II · AgelessRx
- `miles` (NCT02432287): Completed · phase IV · Albert Einstein College of Medicine
- `ubx1325` (NCT04857996): Completed · phase II · Unity Biotechnology, Inc.
- `fisetin-mayo` (NCT03675724): Enrolling by invitation · phase II · Mayo Clinic
- `dasatinib-quercetin` (NCT02874989): Completed · phase I · Wake Forest University Health Sciences
- `nmn-pennington` (NCT03151239): Completed · phase Observational · Washington University School of Medicine ⚠ intervention mismatch
- `spermidine-ipt` (NCT02755246): Completed · phase II · Charite University, Berlin, Germany

### Flagged — stored intervention does not match registry (1)

- `nmn-pennington` (NCT03151239)
  - stored: `Nicotinamide mononucleotide`
  - registry: `NMN supplement`, `Placebo`
  - registry title: *Effect of "Nicotinamide Mononucleotide" (NMN) on Cardiometabolic Function*

### Unregistered — no valid NCT ID (8)

- `tame` — `nctId: N/A (planned)`
- `nr-queensland` — `nctId: Multiple`
- `rapamycin-dog-aging` — `nctId: N/A`
- `akg-rejuvant` — `nctId: Observational cohort`
- `glp1-healthspan` — `nctId: Multiple (SELECT, STEP-HFpEF)`
- `17a-estradiol-itp` — `nctId: Pilot`
- `sglt2-aging` — `nctId: Multiple`
- `bioage-bge-117` — `nctId: Multiple`

## Deceased candidates from Wikidata (ORCID match) — 2026-12-22

35 candidates. Each requires human verification before marking deceased in the dataset.
Source: Wikidata SPARQL. ORCID-match only (no name-only fuzzy matches).

| slug | name | orcid | death date (Wikidata) | Wikidata |
|---|---|---|---|---|
| `alfred-lewis-goldberg` | Alfred Lewis Goldberg | 0000-0002-8319-5856 | 2023-04-18 | [Q88043992](https://www.wikidata.org/wiki/Q88043992) |
| `amir-lerman` | Amir Lerman | 0000-0002-9446-5313 | 2026-02-23 | [Q77286771](https://www.wikidata.org/wiki/Q77286771) |
| `angelika-amon` | Angelika Amon | 0000-0001-9837-0314 | 2020-10-29 | [Q4762704](https://www.wikidata.org/wiki/Q4762704) |
| `beth-levine` | Beth Levine | 0000-0002-1460-1638 | 2020-06-15 | [Q4897570](https://www.wikidata.org/wiki/Q4897570) |
| `christian-gieger` | Christian Gieger | 0000-0001-6986-9554 | 2026-02-21 | [Q139271252](https://www.wikidata.org/wiki/Q139271252) |
| `denise-c-park` | Denise C. Park | 0000-0003-2050-3513 | 2026-02-01 | [Q89225886](https://www.wikidata.org/wiki/Q89225886) |
| `dieter-ferring` | Dieter Ferring | 0000-0002-9068-0921 | 2017-08-03 | [Q96211457](https://www.wikidata.org/wiki/Q96211457) |
| `gary-d-lopaschuk` | Gary D. Lopaschuk | 0000-0003-1010-0454 | 2025-04-02 | [Q87804999](https://www.wikidata.org/wiki/Q87804999) |
| `gert-g-wagner` | Gert G. Wagner | 0000-0002-5985-4073 | 2024-01-28 | [Q1515193](https://www.wikidata.org/wiki/Q1515193) |
| `gertrudis-i-j-m-kempen` | Gertrudis I. J. M. Kempen | 0000-0002-7053-2198 | 2022-08-30 | [Q47280850](https://www.wikidata.org/wiki/Q47280850) |
| `hal-l-kendig` | Hal L Kendig | 0000-0002-0353-3182 | 2018-06-04 | [Q48210385](https://www.wikidata.org/wiki/Q48210385) |
| `hanneke-a-h-wijnhoven` | Hanneke A. H. Wijnhoven | 0000-0001-9025-2073 | 2026-07-03 | [Q86868005](https://www.wikidata.org/wiki/Q86868005) |
| `igor-grossmann` | Igor Grossmann | 0000-0003-2681-3600 | 2013-08-04 | [Q83821945](https://www.wikidata.org/wiki/Q83821945) |
| `james-w-vaupel` | James W. Vaupel | 0000-0003-0783-3905 | 2022-03-27 | [Q833843](https://www.wikidata.org/wiki/Q833843) |
| `john-q-trojanowski` | John Q. Trojanowski | 0000-0002-9239-8794 | 2022-02-08 | [Q6253636](https://www.wikidata.org/wiki/Q6253636) |
| `judith-campisi` | Judith Campisi | 0000-0001-6858-9462 | 2024-01-19 | [Q19956736](https://www.wikidata.org/wiki/Q19956736) |
| `kathryn-hyer` | Kathryn Hyer | 0000-0002-6445-3602 | 2021-01-01 | [Q93054881](https://www.wikidata.org/wiki/Q93054881) |
| `leonard-hayflick` | Leonard Hayflick | 0000-0003-1831-844X | 2024-08-01 | [Q1819009](https://www.wikidata.org/wiki/Q1819009) |
| `ludmila-b-buravkova` | Ludmila B. Buravkova | 0000-0001-6994-557X | 2026-06-03 | [Q29358695](https://www.wikidata.org/wiki/Q29358695) |
| `martha-clare-morris` | Martha Clare Morris | 0000-0002-5355-4918 | 2020-02-15 | [Q86729995](https://www.wikidata.org/wiki/Q86729995) |
| `martial-van-der-linden` | Martial Van der Linden | 0000-0002-2225-1834 | 2019-10-10 | [Q77159531](https://www.wikidata.org/wiki/Q77159531) |
| `nicolas-barnich` | Nicolas Barnich | 0000-0001-9465-7844 | 2024-05-16 | [Q54165579](https://www.wikidata.org/wiki/Q54165579) |
| `paolo-sassone-corsi` | Paolo Sassone‐Corsi | 0000-0001-7091-3954 | 2020-07-22 | [Q3362664](https://www.wikidata.org/wiki/Q3362664) |
| `ren-ke-li` | Ren‐Ke Li | 0000-0002-2584-060X | 2026-10-10 | [Q50205349](https://www.wikidata.org/wiki/Q50205349) |
| `richie-poulton` | Richie Poulton | 0000-0002-1052-4583 | 2023-09-29 | [Q57078994](https://www.wikidata.org/wiki/Q57078994) |
| `ronald-klein` | Ronald Klein | 0000-0002-4428-6237 | 2019-08-31 | [Q44045637](https://www.wikidata.org/wiki/Q44045637) |
| `sabzali-a-javadov` | Sabzali A. Javadov | 0000-0002-7024-5383 | 2024-06-04 | [Q89557988](https://www.wikidata.org/wiki/Q89557988) |
| `solomon-h-snyder` | Solomon H. Snyder | 0000-0002-6818-7022 | 2026-12-20 | [Q1681665](https://www.wikidata.org/wiki/Q1681665) |
| `vladimir-kh-khavinson` | Vladimir Kh. Khavinson | 0000-0001-7547-7725 | 2024-01-05 | [Q4494454](https://www.wikidata.org/wiki/Q4494454) |
| `vladislav-v-bezrukov` | Vladislav V Bezrukov | 0000-0002-3913-3818 | 2023-09-16 | [Q12081614](https://www.wikidata.org/wiki/Q12081614) |
| `vojtech-adam` | Vojtěch Adam | 0000-0002-8527-286X | 2024-05-21 | [Q30322452](https://www.wikidata.org/wiki/Q30322452) |
| `woodring-erik-wright` | Woodring Erik Wright | 0000-0001-6838-6665 | 2019-08-02 | [Q59693488](https://www.wikidata.org/wiki/Q59693488) |
| `yuan-xiang-pan` | Yuan‐Xiang Pan | 0000-0003-3219-4367 | 2026-09-07 | [Q52725140](https://www.wikidata.org/wiki/Q52725140) |
| `-32` | В. С. Баранов | 0000-0002-6518-1207 | 2022-09-01 | [Q55102223](https://www.wikidata.org/wiki/Q55102223) |
| `-12` | Василий Николаевич Попов | 0000-0003-1294-8686 | 2023-04-13 | [Q18634844](https://www.wikidata.org/wiki/Q18634844) |

## Deceased — individual case notes

### Olivier Toussaint
- Our record: `olivier-toussaint` (no ORCID stored)
- Checked: Wikipedia (no dedicated page for the aging researcher — only a disambiguation hit against a French musician), Wikidata (Q30093175 exists with label "Olivier Toussaint, researcher" but has **no claims** for birth/death/employer/ORCID), de Magalhães' Wikipedia page confirms Toussaint was his PhD supervisor at University of Namur.
- **Cannot verify death from any source I fetched this session.** Needs a human to find the Namur URBC obituary or equivalent before any change to the dataset.

## Deceased — verification notes for the 11 applied cases

All 11 (Campisi + batch of 10) use Wikipedia as `deathSource`. Each was
verified in this session by fetching the Wikipedia URL and finding the
death date in the article body. Specific caveats:

- **`vladimir-kh-khavinson`**: Wikidata said `2024-01-05`; Wikipedia says
  **`6 January 2024`**. Applied Wikipedia's date (`2024-01-06`) since
  Wikipedia's infobox explicitly shows the day and Wikidata is populated
  from Wikipedia.
- **`solomon-h-snyder`**: Wikipedia states died **2026-12-20** (= date
  this file was generated). Secondary source cited in Wikipedia
  (sollevinson.com funeral home obituary) was not reachable from this
  environment (default-agent blocked). Applied with Wikipedia as source;
  recommend a human spot-check against the funeral home URL or a
  mainstream obituary before publishing.
- Three entries (`beth-levine`, `woodring-erik-wright`, `alfred-lewis-goldberg`)
  had their Wikipedia obit-citation URL 404 on wikitext fetch. The
  Wikipedia PAGE loads fine and contains the date. Not a concern for
  verification; just noting.

All other 7 batch entries matched the date in Wikipedia body text with no
caveats.
