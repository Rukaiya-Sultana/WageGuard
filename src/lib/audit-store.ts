"use client";

import { useSyncExternalStore } from "react";
import { auditRecordSchema, type AuditRecord } from "@/domain/audit/record";
import type { ActionId } from "@/domain/audit/actions";
import type { z } from "zod";
import type { auditOperation } from "@/domain/account/contracts";

const key = "wageguard.audits.v1";
const change = "wageguard:audit-change";
const empty = { records: [] as AuditRecord[], error: false };
const unavailable = { ...empty, error: true };
let lastValue: string | null = null;
let snapshot = empty;
type CloudState = {
  status: "checking" | "disabled" | "guest" | "account" | "unavailable";
  userId?: string;
  records: AuditRecord[];
  error: boolean;
  guestOverride?: boolean;
};
const initialCloud: CloudState = { status: "checking", records: [], error: false };
let cloud = initialCloud;
let requestNumber = 0;

function notify() {
  window.dispatchEvent(new Event(change));
}

function readLocal() {
  try {
    const value = localStorage.getItem(key);
    if (value === lastValue) return snapshot;
    const data: unknown = JSON.parse(value ?? "[]");
    const result = auditRecordSchema.array().safeParse(data);
    snapshot = result.success ? { records: result.data, error: false } : unavailable;
    lastValue = value;
    return snapshot;
  } catch {
    return unavailable;
  }
}

function read() {
  return cloud.status === "account" && !cloud.guestOverride ? cloud : readLocal();
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(change, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(change, listener);
  };
}

export function useAudits() {
  return useSyncExternalStore(subscribe, read, () => empty);
}

export function useCloudAccount() {
  return useSyncExternalStore(subscribe, () => cloud, () => initialCloud);
}

export async function refreshCloud() {
  if (typeof navigator !== "undefined" && !navigator.onLine) return;
  const run = ++requestNumber;
  try {
    const response = await fetch("/api/audits", { cache: "no-store", signal: AbortSignal.timeout(12_000) });
    const data = await response.json();
    if (run !== requestNumber) return;
    if (data.state === "account" && typeof data.userId === "string") {
      const parsed = auditRecordSchema.array().safeParse(data.records);
      cloud = { status: "account", userId: data.userId, records: parsed.success ? parsed.data : [], error: !parsed.success, guestOverride: cloud.userId === data.userId && cloud.guestOverride };
    } else if (data.state === "guest" || data.state === "disabled") {
      cloud = { ...initialCloud, status: data.state };
    } else {
      cloud = { ...cloud, status: cloud.userId ? "account" : "unavailable", error: true };
    }
  } catch {
    if (run !== requestNumber) return;
    cloud = { ...cloud, status: cloud.userId ? "account" : "unavailable", error: true };
  }
  notify();
}

export function setGuestWorkspace(value: boolean) {
  cloud = { ...cloud, guestOverride: value };
  notify();
  if (!value) void refreshCloud();
}

async function cloudMutation(operation: z.infer<typeof auditOperation>, account = cloud.userId) {
  if (!account || cloud.userId !== account) throw new Error("Account unavailable");
  const response = await fetch("/api/audits", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-WageGuard-Account": account },
    body: JSON.stringify(operation),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    if ([401, 409].includes(response.status)) await refreshCloud();
    throw new Error("Sync unavailable");
  }
}

export async function importGuestAudits() {
  const local = readLocal();
  if (local.error) throw new Error("Guest records unavailable");
  const account = cloud.userId;
  if (!account) throw new Error("Account unavailable");
  const count = local.records.length;
  for (let index = 0; index < count; index += 25) {
    await cloudMutation({ kind: "import", confirmed: true, records: local.records.slice(index, index + 25) }, account);
  }
  await refreshCloud();
  return count;
}

export function useGuestAudits() {
  return useSyncExternalStore(subscribe, readLocal, () => empty);
}

export async function saveAudit(record: AuditRecord) {
  if (cloud.status === "account" && !cloud.guestOverride) {
    await cloudMutation({ kind: "save", record });
    await refreshCloud();
    return;
  }
  const current = readLocal();
  if (current.error) throw new Error("Audit history is unavailable.");
  write([record, ...current.records.filter(item => item.id !== record.id)]);
}

function write(records: AuditRecord[]) {
  localStorage.setItem(key, JSON.stringify(records));
  notify();
}

export async function deleteAudit(id: string) {
  if (cloud.status === "account" && !cloud.guestOverride) {
    await cloudMutation({ kind: "delete", id });
    await refreshCloud();
    return;
  }
  const current = readLocal();
  if (current.error) throw new Error("Audit history is unavailable.");
  write(current.records.filter(record => record.id !== id));
}

export async function changeActionProgress(id: string, action: ActionId, checked: boolean) {
  if (cloud.status === "account" && !cloud.guestOverride) {
    await cloudMutation({ kind: "action", id, action, checked });
    await refreshCloud();
    return;
  }
  const current = readLocal();
  if (current.error || !current.records.some(item => item.id === id)) throw new Error("Saved audit is unavailable.");
  write(current.records.map(record => {
    if (record.id !== id) return record;
    const completedActions = new Set(record.completedActions);
    if (checked) completedActions.add(action);
    else completedActions.delete(action);
    return { ...record, completedActions: [...completedActions] };
  }));
}

export async function resetAudits() {
  if (cloud.status === "account" && !cloud.guestOverride) {
    await cloudMutation({ kind: "reset" });
    await refreshCloud();
    return;
  }
  localStorage.removeItem(key);
  notify();
}
