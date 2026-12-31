import { WorkerAdvisor } from "@/components/worker-advisor";
import { PageHeading } from "@/components/page-heading";
import { advisorSettings } from "@/lib/server/advisor";
import { supabaseSettings } from "@/lib/server/supabase";

export const metadata = { title: "Worker advisor" };

export default function AdvisorPage() {
  return <><PageHeading label="WORKER INTELLIGENCE" title="Worker advisor" description="Understand a finding and decide what to check next." />
    <WorkerAdvisor configured={Boolean(advisorSettings() && supabaseSettings())} /></>;
}
