# WageGuard

WageGuard helps wage-based workers in Bangladesh check compensation and document differences. The project was built for SEU CS SPARK 2026, Domain A, with alignment to [UN SDG 8, Target 8.8](https://sdgs.un.org/goals/goal8).

## Run locally

Use Node.js 24 (the verification environment) and npm.

```bash
npm ci
npm run dev
```

The development server defaults to localhost:3000. Open **New audit** and select **Scan a payslip** or **Enter salary manually**. Use a sample directly or download and re-upload its PNG. Select **Extract text**, review the highlighted fields and confirm the values before calculating. Save the audit to see it in History and download it from Reports.

```bash
npm run lint
npm test
npm run build
```

With the app running on port 3000 and Chrome installed, run `npm run test:browser`. The tests cover the Phase 1 workflow, the seven routes at a mobile viewport, and real browser OCR of all three generated sample PNGs with third-party requests blocked. Set `WAGEGUARD_TEST_URL` or `WAGEGUARD_BROWSER_CHANNEL` to use a different local URL or browser channel.

### Repeatable synthetic checks

| Sample | Expected result after review |
| --- | --- |
| Correct compensation | BDT 17,000 expected and received |
| Potential overtime underpayment | BDT 17,300 expected, BDT 16,700 received, with BDT 600 below the estimated overtime amount |
| Multiple allowances and deductions | BDT 2,400 in allowances and BDT 900 in deductions, with BDT 21,100 expected and received |

The samples use original, fictional figures. To check unexpected deductions on the itemized sample, enter BDT 700 in **Expected deductions**. This gives a BDT 200 deduction finding and a BDT 200 net shortfall. The line and net findings describe overlapping comparisons.

## OCR and privacy

The scanner accepts one PNG, JPG, or JPEG up to 8 MB and 16 megapixels. Each dimension is limited to 8,192 pixels. PDF uploads and Bangla OCR are outside the supported formats. English OCR works best on upright, sharp images with recognizable labels and single-line values. Recognition scores describe OCR output only. Missing and ambiguous fields are left blank, and itemized allowances and deductions require a labeled total or manual entry. The parser does not assume a gross or net figure is actually paid. Workers confirm the displayed net amount against what they received.

The dev and build scripts copy the Tesseract.js worker, compatible WebAssembly builds, and packaged English model to `public/ocr-runtime`. These generated files are ignored by Git. Include that directory in a deployment’s public assets. OCR uses same-origin assets and browser processing. It never sends images or OCR text to a server or saves them in audit history. Saved audits contain reviewed numeric values, the month, source and assumptions, and a save timestamp.

## Calculation and privacy

Expected net pay is regular compensation plus overtime pay and allowances, less independently expected deductions when provided, or recorded deductions otherwise. The signed difference is expected net pay minus actual payment. Percentage difference uses expected net pay as the denominator and is unavailable when it is zero. Calculations use integer poisha and round overtime once to the nearest poisha, with ties rounded up.

An overtime finding requires both the estimate inputs and recorded overtime pay. An unexpected-deduction finding requires expected and recorded deductions. A net difference by itself cannot establish a cause. Missing comparison inputs or manual zero assumptions can be shown as completeness findings. Reports organize supplied inputs, dates and estimates, with no legal certification.

Personal analytics use the latest saved audit for each distinct pay month. Positive monthly net shortfalls are summed without offsetting above-estimate payments. Repeated categories require at least two distinct months. Synthetic records and the illustrative trend are excluded from personal analytics. Saved records are unencrypted in browser localStorage and are accessible to anyone with access to the same profile. Reset removes the browser’s saved audit data. Downloaded PDFs remain where they were saved. A report for a personal shortfall may include historical shortfall context from other saved months.

## Architecture and dependencies

- Next.js and React provide routing and rendering. TypeScript models the application.
- Tailwind CSS, the existing shadcn/ui primitives, Radix UI, class variance authority, `cn`, and tw-animate-css provide styling and UI primitives.
- Lucide provides icons. Motion animates the landing preview.
- Zod validates audit inputs and stored records. jsPDF generates reports in the browser. Tesseract.js and its WebAssembly core run OCR with the `@tesseract.js-data/eng` model served locally.
- Fontsource bundles the open-source Manrope and Inter fonts locally. ESLint and Vitest check code quality and calculation behavior. Playwright verifies browser workflows.
- The starter manifest also includes next-themes, Recharts, and Sonner. The current product uses CSS charts and the existing interface feedback components.

Project code lives in `src/app` (routes and styles), `src/components` (UI), `src/domain/audit` (validation, calculation, findings, and history), `src/domain/ocr` (file checks and text parsing), and `src/lib` (browser OCR, synthetic examples, storage, formatting, and PDF export).

## AI assistance

OpenAI Codex assisted in both phases with architecture, UI, implementation, synthetic fixture design, tests, documentation, and verification. The Next.js starter and preinstalled shadcn/ui components were the base scaffolding. WageGuard-specific code was written for this project. OCR uses a locally executed Tesseract model. Calculations and findings use deterministic rules. No hosted AI service is invoked.
