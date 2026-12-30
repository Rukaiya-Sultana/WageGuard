import { ArrowUpRight } from "lucide-react";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "Worker resources" };

export default function RightsPage() {
  return <>
    <PageHeading label="BANGLADESH" title="Worker resources" description="Know which records to check and where to look for official information." />
    <section className="panel readable"><h2>Gather records for one pay period</h2>
      <ul><li>Pay statement and proof of the amount received.</li><li>Work schedule or timesheet showing regular and overtime hours.</li><li>Employment terms or written pay arrangements covering rates, allowances and deductions.</li></ul>
      <p>Keep originals and consider removing personal identifiers from copies you share.</p>
    </section>
    <section className="panel readable"><h2>Check which rules apply</h2>
      <p>Confirm the overtime rate and other pay terms before relying on an audit. If you need help interpreting a discrepancy, contact an appropriate labour authority or qualified adviser with your original records.</p>
      <a className="text-link" href="https://lima.dife.gov.bd/en">Department of Inspection for Factories and Establishments <ArrowUpRight size={16} /></a>
    </section>
  </>;
}
