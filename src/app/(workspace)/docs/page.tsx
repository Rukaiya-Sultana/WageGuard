import Link from "next/link";
import { PageHeading } from "@/components/page-heading";
import { estimateNotice } from "@/domain/audit/engine";

export const metadata = { title: "Audit methodology" };

export default function DocsPage() {
  return <>
    <PageHeading label="DOCUMENTATION" title="Audit methodology" description="How WageGuard calculates, interprets, and stores a compensation check." />
    <section className="panel readable"><h2>Calculation in Bangladeshi taka</h2>
      <ul><li>Overtime pay = overtime hours × the hourly overtime rate supplied by the worker.</li><li>Gross estimate = regular compensation + overtime pay + allowances.</li><li>Expected net pay = gross estimate − deductions.</li><li>Difference = expected net pay − actual payment.</li></ul>
      <p>WageGuard rounds overtime to the nearest poisha, with half a poisha rounded up. A positive difference indicates a possible shortfall. Zero means the figures match. A negative difference means the payment is above the estimate.</p>
    </section>
    <section className="panel readable"><h2>What a result can establish</h2><p>{estimateNotice} WageGuard has no built-in statutory rates. Dashboard sample trends and the landing page preview use synthetic data.</p></section>
    <section className="panel readable"><h2>Storage and export</h2><p>You choose whether to save a result. Saved audits stay in this browser profile. PDF exports are generated in your browser and can be kept with the source records.</p><Link className="text-link" href="/history#privacy">Manage audit data</Link></section>
  </>;
}
