import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { CloudAccount } from "@/components/account";
import { PageHeading } from "@/components/page-heading";
import { T } from "@/components/language";
import { serverSupabase } from "@/lib/server/supabase";

export const metadata = { title: "Personal account" };

async function ProtectedAccount() {
  await connection();
  const client = await serverSupabase();
  if (!client) redirect("/login");
  const { data, error } = await client.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError" && error.status !== 401 && error.status !== 403) {
    return <p className="notice"><T>Accounts are temporarily unavailable.</T></p>;
  }
  if (!data.user) redirect("/login");
  return <CloudAccount email={data.user.email ?? ""} />;
}

export default function AccountPage() {
  return <><PageHeading label="PERSONAL WORKSPACE" title="Personal account" description="Manage sync, guest record import, and sign-in." />
    <Suspense fallback={<p role="status"><T>Checking your session…</T></p>}><ProtectedAccount /></Suspense></>;
}
