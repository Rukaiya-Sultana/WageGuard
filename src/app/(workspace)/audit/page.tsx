import { AuditExperience } from "@/components/audit-experience";
import { PageHeading } from "@/components/page-heading";

export const metadata = { title: "New wage audit" };

export default function AuditPage() {
  return <>
    <PageHeading label="COMPENSATION REVIEW" title="New wage audit" description="Compare your expected net pay with what you received." />
    <AuditExperience />
  </>;
}
