# WageGuard project plan

SEU CS SPARK 2026 · Domain A · SDG 8, Target 8.8

## Phase 1

1. Build the shared visual system, public landing page, and responsive workspace.
2. Validate worker-entered compensation details and calculate the result independently of the interface.
3. Show expected net pay, actual pay, the difference, and a line-by-line breakdown.
4. Save records on request. Provide audit history, browser data reset, and PDF exports.
5. Label all demonstration figures synthetic. Explain the method, link to official resources, and distinguish a pay estimate from a verified legal finding.
6. Check arithmetic, lint, production build, and user flows.

## Phase 1 boundaries

The current workspace covers one pay month per audit with manual BDT entries. Rates come from the worker. The historical chart is illustrative. The browser is the sole persistence layer. A PDF organizes reported figures and can accompany original documents.

## Phase 2

- Add a browser-based English payslip scanner with image validation, progress, confidence, and explicit review.
- Provide three original synthetic PNG examples for direct use and download.
- Extend the integer-poisha audit with supported line-item differences, input completeness, and recurring estimates.
- Keep Phase 1 records compatible. Summarize personal figures by distinct pay month and filter saved audits by period, category, or source.
- Include inputs, calculation, timestamps, provenance, findings, uncertainty, and next steps in PDF exports.
- Verify the Phase 1 regression path, file validation and parser behavior, calculations and aggregation, and OCR on the three synthetic payslips.

## Current boundaries

Image inputs are single-page PNG and JPEG. The OCR model and parser are English, and itemized groups require a readable total or manual input. Uploaded images and raw text are transient. Historical comparisons use the latest personal audit per month. There is no legal verification, statutory rate lookup, or account service.

## Future phases

- Validate sector and employment-specific rules with official sources and qualified Bangladesh labour specialists before offering rate lookup.
- Test Bangla terminology and workflows with workers, including on lower-end mobile devices.
- Evaluate multipage PDF import, Bangla OCR, and secure synchronization before expanding data collection.
