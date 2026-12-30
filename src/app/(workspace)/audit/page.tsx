import { AuditForm } from "@/components/audit-form";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "New wage audit" };

export default function AuditPage() {
  return <>
    <PageHeading label="COMPENSATION REVIEW" title="New wage audit" description="Compare your expected net pay with what you received." />
    <AuditForm />
  </>;
}
