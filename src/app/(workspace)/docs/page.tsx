import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { estimateNotice } from "@/domain/audit/engine";

export const metadata = { title: "Audit methodology" };

export default function DocsPage() {
  return <>
    <PageHeading label="DOCUMENTATION" title="Audit methodology" description="How WageGuard calculates, interprets, and stores a compensation check." />
    <section className="panel readable"><h2>Scan a payslip</h2>
      <p>Use one upright English payslip image in PNG, JPG or JPEG. Images are limited to 8 MB, 16 megapixels, and 8,192 pixels per side. PDF uploads are unsupported.</p>
      <p>Tesseract.js reads the image in your browser. Its confidence scores are recognition scores. Check each extracted field against the image, confirm the applicable overtime rate, and compare net pay with the payment you received. Missing or conflicting values are left blank. When allowances or deductions have no readable total, enter the confirmed total yourself.</p>
      <Link className="text-link" href="/audit">Open the audit workflow</Link>
    </section>
    <section className="panel readable"><h2>Calculation in Bangladeshi taka</h2>
      <ul><li>Overtime pay = overtime hours × the hourly overtime rate confirmed by the worker.</li><li>Gross estimate = regular compensation + overtime pay + allowances.</li><li>Expected net pay = gross estimate − expected deductions, or recorded deductions if no expected total is supplied.</li><li>Difference = expected net pay − actual payment. The percentage uses expected net pay as its denominator and is unavailable when expected pay is zero.</li></ul>
      <p>WageGuard rounds overtime to the nearest poisha, with half a poisha rounded up. A positive net difference indicates a possible shortfall. Zero means the figures match. A negative difference means the payment is above the estimate.</p>
    </section>
    <section className="panel readable"><h2>What a result can establish</h2><p>{estimateNotice} A specific overtime or deduction finding requires both sides of that comparison. Net and line-item differences may overlap. Missing supporting values limit which discrepancies can be evaluated.</p>
      <p>The monthly summary uses the latest saved personal audit per month. Positive shortfalls contribute to the total. Recurrence means a category appeared in at least two distinct months. Sample payslips and dashboard demo trends use synthetic data and are excluded from those totals.</p>
    </section>
    <section className="panel readable"><h2>Storage and export</h2><p>Your payslip image and raw OCR text are temporary. Saving stores reviewed figures and the source in this browser profile. PDF exports are generated locally and can accompany original records. They contain estimated results and carry no legal certification.</p><Link className="text-link" href="/history#privacy">Manage audit data</Link></section>
  </>;
}
