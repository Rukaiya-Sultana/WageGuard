import { AuthPanel } from "@/components/account";
import { PageHeading } from "@/components/page-heading";
import { supabaseSettings } from "@/lib/server/supabase";

export const metadata = { title: "Register" };

export default function RegistrationPage() {
  return <><PageHeading label="PERSONAL WORKSPACE" title="Register" description="Create an optional account for cross-device sync." /><AuthPanel register enabled={Boolean(supabaseSettings())} /></>;
}
