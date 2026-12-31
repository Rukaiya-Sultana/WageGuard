import { AuthPanel } from "@/components/account";
import { PageHeading } from "@/components/page-heading";
import { supabaseSettings } from "@/lib/server/supabase";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return <><PageHeading label="PERSONAL WORKSPACE" title="Sign in" description="Access your synced audits and checklist progress." /><AuthPanel enabled={Boolean(supabaseSettings())} /></>;
}
