import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { BenchmarkSummary } from "@/components/impact";
import { T } from "@/components/language";

export const metadata = { title: "Audit methodology" };

export default function DocsPage() {
  return <>
    <PageHeading label="DOCUMENTATION" title="Audit methodology" description="How WageGuard calculates, interprets, and stores a compensation check." />
    <section className="panel readable" id="demo"><h2><T>Guest demo</T></h2>
      <p><T>No account is required. Open New audit and choose Scan a payslip. Select the synthetic overtime sample, review the extracted values and calculate. This fixture shows a BDT 600 estimated difference. You can test the action checklist, save the audit and download a PDF without using real salary records.</T></p>
      <p><T>WageGuard combines manual or OCR-assisted pay checks, reasons for flagged differences, a local action checklist, audit history, an English PDF report, and a bilingual worker rights centre.</T></p>
      <Link className="text-link" href="/audit"><T>Start a wage audit</T></Link>
    </section>
    <section className="panel readable" id="judge-access"><h2><T>Judge demo access</T></h2>
      <p><T>Guest auditing remains open without signing in. Use this shared demo account with synthetic data only. WageGuard has no separate admin role.</T></p>
      <dl className="breakdown">
        <div><dt><T>Email address</T></dt><dd><code>judge@wageguard.example</code></dd></div>
        <div><dt><T>Password</T></dt><dd><code>WageGuard@Demo2026!</code></dd></div>
      </dl>
      <a className="text-link" href="https://wage-guard-two.vercel.app/login"><T>Sign in to the live demo</T></a>
    </section>
    <section className="panel readable" id="setup"><h2><T>Implementation and setup</T></h2>
      <p><T>Accounts are optional. Signed-in workers can sync reviewed figures and checklist progress. Guest records stay separate unless you explicitly copy them from the Account page.</T></p>
      <p><T>The worker advisor provides labeled local guidance in English and Bangla. Configured AI requires sign-in and consent for sending the question, with a separate choice for audit amounts. Always check the cited official sources. AI can make mistakes.</T></p>
      <p><T>Reports can combine one selected audit per month in a portfolio. After one online visit prepares the app, the manual audit can run offline. Account pages, synced records, and AI responses are never stored in the offline cache.</T></p>
      <p><T>Supabase Auth and PostgreSQL row-level policies support optional accounts. A server-side OpenAI-compatible endpoint can power the optional advisor. Environment variables, database migration, and deployment instructions are in the README. The core guest workflow needs no keys.</T></p>
    </section>
    <section className="panel readable" id="scan-method"><h2><T>Scan a payslip</T></h2>
      <p><T>Upload one clear English-language PNG or JPEG (up to 8 MB and 16 megapixels). OCR runs in your browser. It cannot read Bangla text or PDF uploads. Check every suggested value and fill missing totals or use manual entry. Bangla and English digits both work in the salary fields.</T></p>
      <p><T>An OCR score only describes text recognition. Compare net pay with your payment record and confirm the overtime rate you enter.</T></p>
    </section>
    <section className="panel readable" id="impact-method"><h2><T>Calculation and impact methodology</T></h2>
      <p><T>Expected net pay equals regular pay plus allowances and overtime minus deductions. Overtime is the supplied hours times the supplied hourly rate, rounded to the nearest poisha, with a half poisha rounded up. Expected deductions replace recorded deductions when independently supplied.</T></p>
      <p><T>The signed difference is expected net pay minus actual payment. Percentage difference divides that result by expected pay and is unavailable when expected pay is zero. Line-item findings require both comparison values and can overlap with the net difference.</T></p>
      <p><T>Completed audits count all saved personal audits. Financial totals use the latest saved personal audit for each distinct pay month. Only positive net differences contribute to total shortfall. A category recurs when it appears in at least two distinct months. Synthetic audits are excluded.</T></p>
      <p><T>These totals describe activity in this browser and estimated pay differences. They provide no measure of recovered wages, adoption, or social outcomes.</T></p>
    </section>
    <section className="panel readable" id="deployment"><h2><T>Purpose and operation</T></h2>
      <p><T>WageGuard is a SEU CS SPARK 2026 Domain A project aligned with UN SDG 8, Target 8.8. It helps wage-based workers in Bangladesh make sense of pay statements and keep records when regular pay, overtime, or deductions are hard to reconcile.</T></p>
      <p><T>Install with npm ci, run npm run dev, and open New audit. Choose a synthetic sample to test the scanner without using a personal payslip. Run npm run lint, npm test, npm run build, npm run test:browser and npm run benchmark to verify the project. The browser commands need a running app and Chrome.</T></p>
      <p><T>Next.js and React provide the interface. TypeScript and Zod validate and calculate the figures independently of the interface. The browser stores saved records and runs Tesseract.js with packaged English trained data. jsPDF creates reports. Fontsource supplies Manrope, Inter and Noto Sans Bengali. Tailwind CSS, shadcn/ui, Radix UI, Lucide and Motion support the interface, and Playwright and Vitest run the tests. Sample payslips use generated images and fictional data.</T></p>
      <a className="text-link" href="https://github.com/Rukaiya-Sultana/WageGuard#architecture-and-dependencies"><T>Repository and full dependency disclosure</T></a>
    </section>
    <section className="panel readable" id="ai-assistance"><h2><T>ChatGPT and Codex assistance</T></h2>
      <p><T>OpenAI Codex assisted in this ChatGPT/Codex workflow with implementation, translation, source research, synthetic fixtures, tests and documentation. The requester supplied the project brief, competition requirements and scope. Individual team roles and any separate ChatGPT use are undocumented.</T></p>
    </section>
    <section className="panel readable" id="privacy-method"><h2><T>Privacy, legal limits and adoption</T></h2>
      <p><T>Images and raw OCR text are kept only for the current session. Saved audit values and checklist progress are unencrypted in this browser profile. People with access to the profile may be able to read them. Delete one audit or reset local data in History. Downloaded reports remain on your device.</T></p>
      <p><T>Reports are currently in English. Audit findings are estimates and carry no legal certification. The rights centre links to official sources. WageGuard uses only the rates entered by the worker and does not submit a claim or complaint.</T></p>
      <p><T>The proposed model keeps core checks free for workers. Worker organisations could introduce the tool in training or offer supported use, funded by grants or institutional training and support fees. The proposal excludes selling worker records or charging a share of recovered wages. It has not been validated in the field.</T></p>
      <Link className="text-link" href="/history#privacy"><T>Manage audit data</T></Link>
    </section>
    <BenchmarkSummary />
  </>;
}
