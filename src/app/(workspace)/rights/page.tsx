import { PageHeading } from "@/components/page-heading";
import { RightsCentre } from "@/components/rights-centre";

export const metadata = { title: "Worker rights centre" };

export default function RightsPage() {
  return <>
    <PageHeading label="BANGLADESH" title="Worker rights centre" description="Find practical wage guidance and check the official sources for your workplace." />
    <RightsCentre />
  </>;
}
