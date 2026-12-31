# WageGuard — Preliminary submission

SEU CS SPARK 2026 · Domain A · UN SDG 8, Target 8.8

## Problem and intended users

Wage-based workers in Bangladesh may need to piece together their basic pay, overtime, allowances, deductions, and payment receipts to understand whether a pay period adds up. WageGuard helps them make a check independently and keep a record of the figures and follow-up steps.

## Working demonstration

The bilingual guest workflow supports manual entries or English image OCR, explicit field review, deterministic pay calculations, explained findings, local action checklists, reports, and a multi-period evidence portfolio. The searchable rights centre links to government sources. The worker advisor offers deterministic guidance, with optional consent-based AI when configured and signed in. Optional Supabase accounts sync reviewed audit figures and checklist progress. Offline manual auditing works after the app has prepared its public shell online. Guests need no credentials. The dedicated judge account can be used to test sign-in and sync.

The differentiator is the combination of in-browser scanning, explicit worker confirmation, and evidence requirements for line-item findings. A net difference alone cannot identify its cause. The intended impact is to help workers ask more specific questions about pay and preserve useful records, in line with the labour-rights focus of [UN Target 8.8](https://sdgs.un.org/goals/goal8). This describes a goal, with no claim of wages recovered or workers served.

The proposed adoption model keeps core checks free for workers. Worker organisations and legal-aid partners could introduce the tool through workshops. Grants and optional institutional training or support could fund maintenance. The project does not propose selling worker information or taking a share of wage recoveries.

## Evidence and limits

The recorded synthetic run matched 24/24 OCR fields, passed 3/3 calculation cases, and completed 3/3 scan-to-PDF workflows. Extraction-to-review time was 2,048 ms median on the recorded setup. These numbers come from three generated English payslips. They do not estimate accuracy on real payslips or measure real-world impact. See the [benchmark record](src/content/benchmark.json).

OCR supports PNG and JPEG with English text. PDF imports and Bangla OCR are unsupported, and PDFs export in English. Audits use worker-supplied rates and produce estimates. Guest storage is browser-local and unencrypted. Signed-in sync uses Supabase. The optional server-side advisor was verified locally with Google Gemini API and `gemini-3.5-flash-lite`. Both services need configuration and a connection. Images and raw OCR output stay on the device. Reports have no legal certification.

## Disclosures

The team directed project scope, configured Supabase, Google Gemini, and Vercel, and reviewed implementation outputs. The [README](README.md#ai-assistance-and-team-contributions) and [public documentation](https://wage-guard-two.vercel.app/docs#ai-assistance) describe ChatGPT and Codex assistance separately and disclose third-party technologies and assets.

## Submission references

- GitHub repository: [Rukaiya-Sultana/WageGuard](https://github.com/Rukaiya-Sultana/WageGuard)
- Live deployment: [WageGuard](https://wage-guard-two.vercel.app/)
- Guest demo: [Start a wage audit](https://wage-guard-two.vercel.app/audit)
- Judge account: [Sign in](https://wage-guard-two.vercel.app/login) · [Access instructions](https://wage-guard-two.vercel.app/docs#judge-access)
- Final demo video URL: `<ADD_FINAL_VIDEO_URL>`
- Final Git commit ID: `<ADD_FULL_COMMIT_ID>`

### Public judge demo credentials (rulebook §3.1)

- Login URL: <https://wage-guard-two.vercel.app/login>
- Demo email: `judge@wageguard.example`
- Demo password: `WageGuard@Demo2026!`

Copy these credentials into the submission form. Use only synthetic records in the shared demo account. Guest access requires no registration or sign-in. WageGuard has no separate admin role.

After the final changes are approved, run `git status --short` to check for uncommitted changes. On the exact revision used for submission, run `git rev-parse HEAD` and copy the full commit ID. Confirm that GitHub and Vercel show that same revision. Verify the live guest route and judge sign-in, and add the final video URL before submitting.
