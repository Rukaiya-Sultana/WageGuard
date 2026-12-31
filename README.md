# WageGuard

WageGuard helps wage-based workers in Bangladesh understand and verify their compensation. When regular pay, overtime, allowances, deductions, and receipts are recorded separately, a worker can struggle to tell whether the payment adds up. The project was built for SEU CS SPARK 2026, Domain A, with alignment to [UN SDG 8, Target 8.8](https://sdgs.un.org/goals/goal8).

## Run locally

Use Node.js 24 (the verification environment) and npm.

```bash
npm ci
npm run dev
```

The development server defaults to localhost:3000. Open **New audit** and select **Scan a payslip** or **Enter salary manually**. Use a sample directly or download and re-upload its PNG. Select **Extract text**, review the highlighted fields and confirm the values before calculating. Save the audit to see it in History and download it from Reports.

### Guest demo and deployment

On a deployed site, open the homepage and choose **Start a wage audit**. Use the built-in synthetic overtime sample to demonstrate the full scan, review, BDT 600 estimate, action checklist, and PDF flow. Guests need no account, API key, paid service, or environment variable. They can also use local advisor guidance and export a multi-period portfolio.

For a fresh [GitHub checkout](https://github.com/Rukaiya-Sultana/WageGuard), use Node.js 24 and run `npm ci`, `npm run build`, then `npm start`. On Vercel, import the repository, select its root and the Next.js preset, and use the checked-in `vercel.json` commands and default framework output. `npm run build` generates the OCR assets first. Leave the optional variables unset for a guest-only deployment. If configuring services, add the variables to the deployment environment before building. On the hosted HTTPS URL, verify the guest flow in a signed-out browser before sharing. [Vercel build configuration](https://vercel.com/docs/builds/configure-a-build)

Select **বাংলা** in the header to use the Bangla interface. The preference persists in this browser, and the document language updates for assistive technology. Wage fields accept Bangla and English digits. The current OCR model, source sample images, and generated PDF files are English.

```bash
npm run lint
npm test
npm run build
```

With the app running on port 3000 and Chrome installed, run `npm run test:browser`. The tests cover the original workflow, all seven routes in English and Bangla at a mobile viewport, browser OCR of all three sample PNGs, rights search, checklist persistence, and audit deletion. Set `WAGEGUARD_TEST_URL` or `WAGEGUARD_BROWSER_CHANNEL` to use a different local URL or browser channel.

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

The storage reset covers WageGuard’s saved records, checklist progress, and language preference for the current browser profile. It cannot remove downloaded PDFs, copies outside WageGuard, or records saved under another browser profile or site origin. An unavailable browser store can prevent saving. Manual calculations still work.

## Optional Supabase accounts

1. Create or open a Supabase project. Run [the migration](supabase/migrations/20261231000100_worker_accounts.sql) once in **SQL Editor**, or link the Supabase CLI to the correct project and run `supabase db push`. It creates the audit and advisor-usage tables, owner-only row policies, and the checklist and quota functions. Use a test project for first verification.
2. In the project’s **Connect** dialog, copy its project URL and new **Publishable key** (`sb_publishable_…`). Copy [.env.example](.env.example) to `.env.local` and set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. For deployed environments set the same server variables in Vercel. Do not use a secret or service-role key. Restart or redeploy after configuration.
3. In **Authentication → Providers → Email**, enable email/password sign-in. If permitting self-registration, enable sign-ups and email confirmation. In **Authentication → URL Configuration**, set **Site URL** to the public HTTPS origin (or `http://localhost:3000` for a separate local test project) and add matching `/auth/confirm` redirect URLs as needed. In **Authentication → Email Templates → Confirm signup**, set its link to `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email`. Test delivery and sign-in with the configured email sender before inviting users. [Supabase Next.js authentication setup](https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs)
4. For judging, use the dedicated public demo account listed in [SUBMISSION.md](SUBMISSION.md#public-judge-demo-credentials-rulebook-31) and [/docs](https://wage-guard-two.vercel.app/docs#judge-access). Confirm that this account exists and its email is confirmed in **Authentication → Users**. Use synthetic data only and keep all other account passwords private. Guest auditing remains open.
5. Sign in on two test accounts. Confirm each sees only its own audits. In one account, save an audit, edit its checklist, and reopen it in a second browser. Try the **Copy guest audits** consent flow, confirm copies are not duplicated, then sign out and verify the guest records remain separate.

Cloud sync stores reviewed inputs, checklist progress and audit timestamps. Original payslip files and raw OCR text never sync. Import is opt-in and leaves local originals intact. Switching to guest mode keeps new saves on the device. In an active account, clearing synced audits deletes the account copies only. Cloud history displays up to the newest 1,000 records. Authorization is validated server-side using Supabase SSR cookies and enforced again by PostgreSQL RLS.

## Advisor, portfolio, and offline manual checks

The bilingual **Worker advisor** defaults to deterministic guidance from the verified rights content. It works in the browser without a provider or login. For optional AI, configure a Supabase account deployment and set server-side `ADVISOR_API_KEY` and `ADVISOR_MODEL` to a Chat Completions model enabled for your provider key. `ADVISOR_BASE_URL` optionally selects a trusted HTTPS OpenAI-compatible base; the default is `https://api.openai.com/v1`. The server calls the base plus `/chat/completions`. Keep these variables out of client bundles and never prefix the key with `NEXT_PUBLIC_`. [OpenAI API quickstart](https://developers.openai.com/api/docs/quickstart)

For Gemini, set `ADVISOR_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/` and `ADVISOR_MODEL=gemini-3.5-flash-lite`. Set `ADVISOR_API_KEY` to a server-side Gemini API key. The configured key returned an answer with `gemini-3.5-flash-lite` during verification and rejected `gemini-2.5-flash`. Apply the model setting to the Vercel production environment and redeploy if using Gemini there. [Gemini OpenAI compatibility](https://ai.google.dev/gemini-api/docs/openai)

Signed-in users must consent before a question is sent. Sharing the chosen finding category and summary amounts requires a separate checkbox. Attachments and raw text are excluded, and users should avoid typing identifiers or document text into a question. The provider receives the question, the relevant educational excerpt, and only the opted-in amounts. Provider terms apply. The daily limit is 20 and the per-minute limit is four per account, with a 12-second provider timeout. Failure falls back to labeled local guidance. Sources shown are the verified knowledge-base links. AI may be incomplete or mistaken and must never be treated as legal advice.

In **Reports**, select personal or synthetic audits and choose up to 120 records for a consolidated English PDF. It groups the newest selected audit per pay month, compares expected and received pay, and summarizes recurring findings and checklist progress. Synthetic and personal records cannot be combined.

To prepare for offline use, open the production app while connected to let the guest audit shell and static resources finish caching. Install from the browser menu where supported. Try going offline and reloading `/audit` to use the local manual workflow. HTTPS or loopback and a compatible service-worker browser are required. The service worker caches the anonymous manual shell and public build assets, never account pages, cloud APIs, provider responses, or audit records. Offline OCR and cloud sync are unsupported. Guest storage remains unencrypted.

## Calculation and impact

Expected net pay is regular compensation plus overtime pay and allowances, less independently expected deductions when provided, or recorded deductions otherwise. The signed difference is expected net pay minus actual payment. Percentage difference uses expected net pay as the denominator and is unavailable when it is zero. Calculations use integer poisha and round overtime once to the nearest poisha, with ties rounded up.

An overtime finding requires both the estimate inputs and recorded overtime pay. An unexpected-deduction finding requires expected and recorded deductions. A net difference by itself cannot establish a cause. Missing comparison inputs or manual zero assumptions can be shown as completeness findings. Reports organize supplied inputs, dates and estimates, with no legal certification.

The impact count includes all saved personal audits. Financial totals and recurring categories use the latest saved personal audit for each distinct pay month. Positive monthly net shortfalls are summed without offsetting above-estimate payments. Repeated categories require at least two distinct months. Synthetic records and the illustrative trend are excluded. These numbers measure local activity and estimates, with no measure of recovered wages, adoption, or social outcomes.

After an audit, the action plan selects follow-up steps based on the findings. Save the audit to retain its checklist. History supports deletion of one audit and its checklist, or reset of all audits, checklists, and the language preference. The browser’s local storage is unencrypted and accessible to anyone with access to the same profile. Downloaded PDFs remain where they were saved. A personal report may include historical shortfall context from other saved months.

### Reproduce the benchmark

Run `npm run benchmark` with the app running locally. For each synthetic sample, a fresh Chrome context compares eight OCR fields before review, checks expected pay, actual pay and the shortfall against independently specified fixture values, and attempts the full upload-to-PDF flow. Third-party requests are blocked. Timing runs from the extraction click until the review screen appears, including worker and model setup. Results depend on hardware, browser, and cache conditions.

The recorded run is in [src/content/benchmark.json](src/content/benchmark.json) and appears in the Methodology route. It is a small English synthetic benchmark. Its results cannot estimate real payslip accuracy.

On 31 December 2026, the Windows run in headless Chrome 159.0.8154.113 returned 3/3 audit calculations, 24/24 matched OCR fields, and 3/3 completed scan-to-PDF workflows. Extraction-to-review took 1,986, 2,048, and 2,073 ms, with a median of 2,048 ms.

## Bangladesh labour rights knowledge centre

The bilingual centre covers wage transparency, overtime, deductions, payment records, workplace rights, and assistance. It distinguishes practical advice from statutory references and describes relevant worker classifications. Official source links and check dates are displayed with each topic. Core sources include the [Bangladesh Labour Act](https://bdlaws.minlaw.gov.bd/act-details-952.html?lang=en), the [Bangladesh EPZ Labour Act](https://bdlaws.minlaw.gov.bd/act-print-1285.html), and the [official DIFE assistance portal](https://lima.dife.gov.bd/en/submit-complaint). The audit does not apply statutory formulas or sector rates, decide whether a rule covers a worker, or file a complaint.

## Architecture and dependencies

- Next.js and React provide routing and rendering. TypeScript models the application.
- Tailwind CSS, the existing shadcn/ui primitives, Radix UI, class variance authority, `cn`, and tw-animate-css provide styling and UI primitives.
- Lucide provides icons. Motion animates the landing preview.
- Zod validates audit inputs and stored records. jsPDF generates reports in the browser. Tesseract.js and its WebAssembly core run OCR with the `@tesseract.js-data/eng` model served locally.
- Fontsource bundles Manrope, Inter, and Noto Sans Bengali locally. Noto Sans Bengali is distributed under SIL OFL 1.1. ESLint and Vitest check code quality and calculation behavior. Playwright runs the browser suite and synthetic benchmark.
- The starter manifest also includes next-themes, Recharts, and Sonner. The current product uses CSS charts and the existing interface feedback components.
- Supabase JS and Supabase SSR provide optional accounts and cross-device sync. Optional AI calls an operator-selected OpenAI-compatible Chat Completions endpoint on the server. PGlite is a development-only PostgreSQL runtime used to exercise the migration and row policies without a managed project.

The payslip fixtures are original, generated PNGs with fictional figures. The project uses no real worker dataset, remote OCR API, or stock photography. WageGuard uses Lucide icons and a project-specific wordmark. The packaged English trained data is a third-party OCR model.

Project code lives in `src/app` (routes and styles), `src/components` (UI), `src/content` (translations, rights articles and recorded benchmark), `src/domain/audit` (validation, calculation, findings, history and action plans), `src/domain/ocr` (file checks and text parsing), and `src/lib` (browser OCR, synthetic examples, storage, localization, formatting, and PDF export).

## Sustainable adoption and business model

The proposed model keeps core wage checks free for workers. Worker organisations, unions, and legal-aid partners could introduce WageGuard through workshops or assisted sessions. Grants or institutional training and deployment support could fund maintenance, legal content review, accessibility testing, and outreach. The model excludes selling worker records or taking a percentage of wages recovered. These are proposed channels and revenue options. Adoption and viability have yet to be tested with workers and partners.

## AI assistance

**ChatGPT and Codex disclosure.** OpenAI Codex provided assistance in this ChatGPT/Codex workflow with architecture, UI, code, translations, official-source research, synthetic fixture design, tests, and documentation. Separate ChatGPT activities outside this workflow have not been verified. The project brief, competition direction, and acceptance requirements were supplied by the requester. Individual team implementation roles, user research, and field validation are undocumented. The Next.js starter and shadcn/ui provided base scaffolding. OCR runs locally in Tesseract. Calculations, findings, and action plans follow deterministic rules. The optional advisor uses a configured model API with consent; the application does not call ChatGPT or Codex.

The [preliminary submission](SUBMISSION.md) and [demo script](DEMO_SCRIPT.md) remain drafts until the final release.
