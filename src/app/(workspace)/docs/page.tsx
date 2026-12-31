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
      <p><T>Guest access requires no registration or sign-in. Use this shared judge account with synthetic data only. WageGuard has no separate admin role.</T></p>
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
      <p><T>Vercel hosts WageGuard and GitHub hosts the repository. Supabase Auth and PostgreSQL row-level policies support optional accounts. The optional server-side advisor was verified locally with Google Gemini API and the gemini-3.5-flash-lite model. Follow the README for environment variables, the database migration, and deployment steps. The core guest workflow needs no keys.</T></p>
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
      <p><T>With Node.js 24, install with npm ci, run npm run dev, and open New audit. Choose one of the three synthetic payslips to test the scanner. Run npm run lint, npm test, and npm run build for local checks. With the app running and Chrome installed, run npm run test:browser and npm run benchmark.</T></p>
      <p><T>Next.js and React render the interface and Next.js serves the optional account and advisor endpoints. TypeScript and Zod validate inputs and calculate findings. The browser handles guest storage, Tesseract.js OCR, and jsPDF export.</T></p>
      <p><T>The payslip images, app icons, and wordmark were created for WageGuard. The payslips use fictional figures. External assets include Lucide icons, locally bundled SIL OFL 1.1 fonts, and Tesseract’s packaged English OCR model. The rights centre cites official Bangladesh government sources. No real worker dataset is used.</T></p>
      <details>
        <summary><T>Third-party packages and locked versions</T></summary>
        <ul>
          <li>Next.js 16.5.3, React and React DOM 19.3.1, TypeScript 5.9.3, Zod 4.6.7</li>
          <li>Tailwind CSS and @tailwindcss/turbopack 4.3.3, shadcn/ui CLI 4.24.1, Radix UI 1.10.1, class-variance-authority 0.7.1, cn 0.5.2, tw-animate-css 1.5.0, Lucide React 1.97.0, Motion 15.0.4</li>
          <li>Tesseract.js and WebAssembly core 7.0.0, @tesseract.js-data/eng 1.0.0, jsPDF 4.2.1</li>
          <li>Fontsource Inter 6.0.2, Manrope 6.0.0, Noto Sans Bengali 6.0.1</li>
          <li>Supabase JS 2.121.0, Supabase SSR 0.12.7</li>
          <li>ESLint 10.17.0, eslint-config-next 16.5.3, Vitest 5.1.2, Playwright Test 1.66.1, PGlite 0.6.4, @types/node 24.19.5, @types/react 19.3.4, @types/react-dom 19.3.0</li>
          <li><T>Retained starter packages</T> · next-themes 0.4.6, Recharts 3.11.3, Sonner 2.0.8</li>
        </ul>
      </details>
      <a className="text-link" href="https://github.com/Rukaiya-Sultana/WageGuard#architecture-and-dependencies"><T>Repository and full dependency disclosure</T></a>
    </section>
    <section className="panel readable" id="ai-assistance"><h2><T>AI assistance and team contributions</T></h2>
      <p><T>ChatGPT assisted with project ideation, SDG alignment, rulebook analysis, architecture planning, development prompts, and submission preparation.</T></p>
      <p><T>Codex assisted with implementation, UI development, translation, source research, synthetic fixtures, testing, and documentation.</T></p>
      <p><T>The team directed the project scope, configured Supabase, Google Gemini, and Vercel, and reviewed implementation outputs. These are team-level contributions.</T></p>
    </section>
    <section className="panel readable" id="privacy-method"><h2><T>Privacy, legal limits and adoption</T></h2>
      <p><T>Images and raw OCR text are kept only for the current session. Saved audit values and checklist progress are unencrypted in this browser profile. People with access to the profile may be able to read them. Delete one audit or reset local data in History. Downloaded reports remain on your device.</T></p>
      <p><T>Signed-in sync stores reviewed figures and checklist progress in Supabase. With consent, Google Gemini can receive a question and, if separately selected, a summary of audit figures. Keep names and other identifying details out of questions. Payslip images and raw OCR text stay on your device.</T></p>
      <p><T>Reports are currently in English. Audit findings are estimates and carry no legal certification. The rights centre links to official sources. WageGuard uses only the rates entered by the worker and does not submit a claim or complaint.</T></p>
      <p><T>The proposed model keeps core checks free for workers. Worker organisations could introduce the tool in training or offer supported use, funded by grants or institutional training and support fees. The proposal excludes selling worker records or charging a share of recovered wages. It has not been validated in the field.</T></p>
      <Link className="text-link" href="/history#privacy"><T>Manage audit data</T></Link>
    </section>
    <BenchmarkSummary />
  </>;
}
