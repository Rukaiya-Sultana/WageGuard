"use client";

import { useSyncExternalStore } from "react";
import { auditRecordSchema, type AuditRecord } from "@/domain/audit/record";
import type { ActionId } from "@/domain/audit/actions";

const key = "wageguard.audits.v1";
const change = "wageguard:audit-change";
const empty = { records: [] as AuditRecord[], error: false };
const unavailable = { ...empty, error: true };
let lastValue: string | null = null;
let snapshot = empty;

function read() {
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

export function saveAudit(record: AuditRecord) {
  const current = read();
  if (current.error) throw new Error("Audit history is unavailable.");
  write([record, ...current.records.filter(item => item.id !== record.id)]);
}

function write(records: AuditRecord[]) {
  localStorage.setItem(key, JSON.stringify(records));
  window.dispatchEvent(new Event(change));
}

export function deleteAudit(id: string) {
  const current = read();
  if (current.error) throw new Error("Audit history is unavailable.");
  write(current.records.filter(record => record.id !== id));
}

export function changeActionProgress(id: string, action: ActionId, checked: boolean) {
  const current = read();
  if (current.error || !current.records.some(item => item.id === id)) throw new Error("Saved audit is unavailable.");
  write(current.records.map(record => {
    if (record.id !== id) return record;
    const completedActions = new Set(record.completedActions);
    if (checked) completedActions.add(action);
    else completedActions.delete(action);
    return { ...record, completedActions: [...completedActions] };
  }));
}

export function resetAudits() {
  localStorage.removeItem(key);
  window.dispatchEvent(new Event(change));
}
