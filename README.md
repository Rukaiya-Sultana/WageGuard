# WageGuard

WageGuard helps wage-based workers in Bangladesh check their compensation and document differences. This Phase 1 project was built for SEU CS SPARK 2026, Domain A, with alignment to [UN SDG 8, Target 8.8](https://sdgs.un.org/goals/goal8).

## Run locally

Use Node.js 24 (the verification environment) and npm.

```bash
npm ci
npm run dev
```

The development server defaults to localhost:3000. Start an audit, calculate expected net pay, and save the result if desired. History shows the saved breakdown and lets you clear audit data. Reports generates a PDF from a saved audit.

```bash
npm run lint
npm test
npm run build
```

With the app running on port 3000 and Chrome installed, run `npm run test:browser` to check the workflow in a real browser. Set `WAGEGUARD_TEST_URL` or `WAGEGUARD_BROWSER_CHANNEL` to use a different local URL or browser channel.

## Calculation and privacy

Expected net pay is regular compensation plus overtime pay and allowances, less deductions. The difference is expected net pay minus actual payment. Calculations use integer poisha and round overtime once to the nearest poisha, with ties rounded up. The engine uses the worker’s rate and makes no statutory determinations.

The preview and dashboard trend are explicitly labeled synthetic data. Saved records are stored without encryption in browser localStorage. There is no account, backend, or cross-device sync. Anyone with access to a shared profile may be able to read saved records. Reset in History removes WageGuard records from that profile. Exported PDFs remain where they were downloaded.

## Architecture and dependencies

- Next.js and React provide routing and rendering. TypeScript models the application.
- Tailwind CSS, the existing shadcn/ui primitives, Radix UI, class variance authority, `cn`, and tw-animate-css provide styling and UI primitives.
- Lucide provides icons. Motion animates the landing preview.
- Zod validates audit inputs and stored records. jsPDF exports reports in the browser.
- Fontsource bundles the open-source Manrope and Inter fonts locally. ESLint and Vitest check code quality and calculation behavior. Playwright verifies browser workflows.
- The starter manifest also includes next-themes, Recharts, Sonner, and Tesseract.js. Phase 1 does not use theme switching, Recharts, toasts, or OCR.

Project code lives in `src/app` (routes and styles), `src/components` (UI), `src/domain/audit` (validation, records, and arithmetic), and `src/lib` (formatting, synthetic examples, storage, and PDF export).

## AI assistance

OpenAI Codex assisted with the original project architecture, interface, audit implementation, tests, documentation, and verification. The Next.js starter and preinstalled shadcn/ui components were the base scaffolding. WageGuard-specific code was written for this project. The application uses deterministic arithmetic and does not call an AI service.
