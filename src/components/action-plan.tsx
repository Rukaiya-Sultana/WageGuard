"use client";

import Link from "next/link";
import { useState } from "react";
import { buildActionPlan, type ActionId } from "@/domain/audit/actions";
import type { AuditResult } from "@/domain/audit/engine";
import { changeActionProgress, useAudits } from "@/lib/audit-store";
import { useLanguage } from "@/lib/language";

export function ActionPlan({ result, recordId, draft = [], onDraft }: {
  result: AuditResult;
  recordId?: string;
  draft?: ActionId[];
  onDraft?: (steps: ActionId[]) => void;
}) {
  const { t } = useLanguage();
  const { records } = useAudits();
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const steps = buildActionPlan(result);
  const record = records.find(item => item.id === recordId);
  const completed = record ? record.completedActions ?? [] : draft;
  const count = steps.filter(step => completed.includes(step.id)).length;

  async function toggle(id: ActionId, checked: boolean) {
    setFailed(false);
    if (recordId) {
      setPending(true);
      try { await changeActionProgress(recordId, id, checked); } catch { setFailed(true); }
      finally { setPending(false); }
    } else {
      onDraft?.(checked ? [...completed, id] : completed.filter(item => item !== id));
    }
  }

  return <section className="action-plan" aria-label={t("Your next steps")}>
    <h3>{t("Your next steps")}</h3>
    <p className="small" role="status">{t("{count} of {total} steps complete", { count, total: steps.length })}</p>
    <ul>{steps.map(step => <li key={step.id}>
      <label><input type="checkbox" checked={completed.includes(step.id)} disabled={pending} onChange={event => void toggle(step.id, event.target.checked)} />
        <span><strong>{t(step.title)}</strong><span className="small">{t(step.description)}</span></span>
      </label>
      {step.id === "assistance" && <Link className="text-link small" href="/rights#assistance">{t("See official assistance options")}</Link>}
    </li>)}</ul>
    {!recordId && <p className="small">{t("Save the audit to keep your checklist in this browser.")}</p>}
    {failed && <p role="alert" className="field-error">{t("Checklist progress could not be saved. Check your browser storage.")}</p>}
  </section>;
}
