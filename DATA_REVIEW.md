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
