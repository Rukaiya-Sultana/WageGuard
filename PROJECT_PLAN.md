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

Image inputs are single-page PNG and JPEG. The OCR model and parser are English, and itemized groups require a readable total or manual input. PDF reports are in English. Uploaded images and raw text are transient. Historical comparisons use the latest personal audit per month. The product makes no legal determination and has no statutory rate lookup or account service.

## Phase 3

- Localize all seven routes, including the scanner, findings and reports interface. Persist the language choice and update the HTML language.
- Publish a searchable, bilingual rights centre with government sources, coverage notes, and verification dates.
- Generate deterministic action plans from audit findings and keep checklist progress in the same local audit record.
- Add individual deletion and a complete local reset. Improve form errors, keyboard focus, and touch targets.
- Show personal impact metrics separately from synthetic data. Run and publish a repeatable synthetic OCR and workflow benchmark.
- Verify both languages, scanner behavior, record compatibility, storage controls, and the production build.

## Sustainability hypothesis

Phase 4 is an intermediate production-readiness and competition documentation checkpoint. Guest use remains the core architecture. The submission and demo drafts are provisional. Authentication, optional database synchronization, and chatbot work are deferred to later phases.

Keep the core check free for wage-based workers. Explore distribution through worker organisations and legal-aid partners, and fund implementation and hands-on training through grants and optional institutional support. Do not sell worker data or claim adoption or wage recovery without field evidence.

## Future phases

- Validate sector and employment-specific rules with official sources and qualified Bangladesh labour specialists before offering rate lookup.
- Test Bangla terminology and workflows with workers, including on lower-end mobile devices.
- Evaluate multipage PDF import, Bangla OCR, and secure synchronization before expanding data collection.
