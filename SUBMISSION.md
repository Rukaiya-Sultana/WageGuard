# WageGuard — Preliminary submission

SEU CS SPARK 2026 · Domain A · UN SDG 8, Target 8.8

## Problem and intended users

Wage-based workers in Bangladesh may need to piece together their basic pay, overtime, allowances, deductions, and payment receipts to understand whether a pay period adds up. WageGuard helps them make a check independently and keep a record of the figures and follow-up steps.

## Working demonstration

The guest workflow supports English and Bangla, manual entries or English image OCR, review of extracted fields, deterministic pay calculations, explanation of differences, a local action checklist, history, and PDF reports. The searchable rights centre links to government sources and explains coverage limits. The dashboard separates personal estimates from synthetic examples. No demo account is required.

The differentiator is the combination of in-browser scanning, explicit worker confirmation, and evidence requirements for line-item findings. A net difference alone cannot identify its cause. The intended impact is to help workers ask more specific questions about pay and preserve useful records, in line with the labour-rights focus of [UN Target 8.8](https://sdgs.un.org/goals/goal8). This describes a goal, with no claim of wages recovered or workers served.

The proposed adoption model keeps core checks free for workers. Worker organisations and legal-aid partners could introduce the tool through workshops. Grants and optional institutional training or support could fund maintenance. The project does not propose selling worker information or taking a share of wage recoveries.

## Evidence and limits

The recorded synthetic run matched 24/24 OCR fields, passed 3/3 calculation cases, and completed 3/3 scan-to-PDF workflows. Extraction-to-review time was 2,048 ms median on the recorded setup. These numbers come from three generated English payslips. They do not estimate accuracy on real payslips or measure real-world impact. See the [benchmark record](src/content/benchmark.json).

OCR supports PNG and JPEG with English text. PDF imports and Bangla OCR are unsupported, and PDF exports are English. Audits use worker-supplied rates and produce estimates. Storage is local to the browser profile and unencrypted. Reports have no legal certification. Individual team roles and field testing are unverified. The [README](README.md) records the project direction supplied in the brief and the ChatGPT/Codex assistance.

## Submission references

- GitHub repository: [Rukaiya-Sultana/WageGuard](https://github.com/Rukaiya-Sultana/WageGuard)
- Final live deployment URL: `<ADD_FINAL_DEPLOYMENT_URL>`
- Final demo video URL: `<ADD_FINAL_VIDEO_URL>`
- Final Git commit ID: `<ADD_FULL_COMMIT_ID>`

After the final changes are approved, run `git status --short` to check for uncommitted changes. On the exact revision used for submission, run `git rev-parse HEAD` and copy the full commit ID. Confirm the GitHub revision and the commit shown on the live deployment match that ID. A commit ID does not include uncommitted work. Update this draft after the remaining phases.
