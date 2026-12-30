import { AuditRecords } from "@/components/audit-records";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "Audit history" };

export default function HistoryPage() {
  return <><PageHeading label="PAY RECORDS" title="Audit history" description="Review compensation checks saved in this browser." /><AuditRecords /></>;
}
