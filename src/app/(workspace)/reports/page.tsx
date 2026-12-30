import { AuditRecords } from "@/components/audit-records";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "Reports" };

export default function ReportsPage() {
  return <><PageHeading label="PAY RECORDS" title="Evidence reports" description="Download a PDF of the figures, calculation, and result for a saved audit. Keep your original pay documents alongside it." /><AuditRecords reports /></>;
}
