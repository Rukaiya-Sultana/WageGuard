"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Cloud, LockKeyhole } from "lucide-react";
import { ActionLink } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { importGuestAudits, refreshCloud, setGuestWorkspace, useCloudAccount, useGuestAudits } from "@/lib/audit-store";
import { useLanguage } from "@/lib/language";

async function authRequest(body: object) {
  const response = await fetch("/api/auth", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), cache: "no-store", signal: AbortSignal.timeout(12_000),
  });
  return response.json() as Promise<{ ok?: boolean; confirmEmail?: boolean; error?: string }>;
}

function notifyAuthChange() {
  if (!("BroadcastChannel" in window)) return;
  const channel = new BroadcastChannel("wageguard-auth");
  channel.postMessage("change");
  channel.close();
}

export function AuthPanel({ register = false, enabled }: { register?: boolean; enabled: boolean }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setStatus("");
    try {
      const result = await authRequest({ kind: register ? "register" : "login", email: String(form.get("email") ?? "").trim(), password: form.get("password") });
      if (result.ok) {
        notifyAuthChange();
        window.location.replace("/account");
        return;
      }
      setStatus(result.confirmEmail ? "Check your email for the confirmation link before signing in." : result.error ?? "Accounts are temporarily unavailable.");
    } catch {
      setStatus("Accounts are temporarily unavailable.");
    } finally { setPending(false); }
  }

  return <div className="auth-layout">
    <div className="auth-intro"><span className="feature-icon"><LockKeyhole size={22} /></span><h2>{t("Your records, across devices")}</h2>
      <p>{t("Sync reviewed pay figures and checklist progress. Payslip images and raw OCR text stay on your device.")}</p>
      <ActionLink href="/audit" variant="outline">{t("Continue as guest")} <ArrowRight /></ActionLink>
    </div>
    <section className="panel auth-panel"><h2>{t(register ? "Create an account" : "Sign in to WageGuard")}</h2>
      {enabled ? <form onSubmit={event => void submit(event)}>
        <label className="field">{t("Email address")}<Input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label className="field">{t("Password")}<Input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 8 : 1} maxLength={128} required /></label>
        <Button className="action" type="submit" disabled={pending}>{t(pending ? "Please wait…" : register ? "Register" : "Sign in")}</Button>
        <p role="status">{t(status)}</p>
        <Link className="text-link" href={register ? "/login" : "/register"}>{t(register ? "Already have an account? Sign in" : "New here? Create an account")}</Link>
      </form> : <p className="notice">{t("Accounts are unavailable on this deployment.")}</p>}
    </section>
  </div>;
}

export function CloudAccount({ email }: { email: string }) {
  const { t, number } = useLanguage();
  const cloud = useCloudAccount();
  const guest = useGuestAudits();
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function migrate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!confirmed || busy) return;
    setBusy(true);
    setNotice("");
    try {
      await importGuestAudits();
      setConfirmed(false);
      setNotice("Guest records copied. The originals remain in this browser.");
    } catch { setNotice("Copy could not finish. You can retry safely."); }
    finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true);
    try {
      const result = await authRequest({ kind: "logout" });
      if (result.ok) {
        notifyAuthChange();
        window.location.replace("/login");
        return;
      }
    } catch { /* Keep the session visible until sign-out succeeds. */ }
    setNotice("Could not sign out. Try again.");
    setBusy(false);
  }

  return <div className="auth-layout">
    <section className="panel auth-panel"><span className="feature-icon"><Cloud size={21} /></span>
      <h2>{t("Personal account")}</h2><p className="account-email">{email}</p>
      <p>{t(cloud.error ? "Sync is unavailable. You can continue in the guest workspace." : "Account audits are separate from guest records on this device.")}</p>
      <div className="actions">
        <Button className="action" variant="outline" onClick={() => setGuestWorkspace(!cloud.guestOverride)}>{t(cloud.guestOverride ? "Switch to synced audits" : "Switch to local guest audits")}</Button>
        {cloud.error && <Button className="action" variant="outline" onClick={() => void refreshCloud()}>{t("Retry sync")}</Button>}
        <Button className="action" variant="outline" disabled={busy} onClick={() => void logout()}>{t("Sign out")}</Button>
      </div>
    </section>
    <section className="panel auth-panel"><h2>{t("Copy guest audits")}</h2>
      <p>{t("Choose whether to copy this browser’s saved figures and checklist progress into this account. Existing synced copies are kept.")}</p>
      <p className="small">{t("Guest audits on this device")} · {number(guest.records.length)}</p>
      <form onSubmit={event => void migrate(event)}>
        <label className="scan-check"><input type="checkbox" checked={confirmed} onChange={event => setConfirmed(event.target.checked)} />
          {t("These records are mine to share. I consent to copying them to my account.")}
        </label>
        <Button className="action" type="submit" disabled={!confirmed || busy || guest.error || !guest.records.length || cloud.status !== "account" || cloud.error}>{t("Copy to my account")}</Button>
      </form>
      <p role="status">{t(notice)}</p>
    </section>
  </div>;
}
