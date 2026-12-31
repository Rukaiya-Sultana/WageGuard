"use client";

import { useLanguage } from "@/lib/language";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Calculator, LockKeyhole, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ActionLink } from "@/components/brand";
import { AuditFindings } from "@/components/audit-findings";
import { ActionPlan } from "@/components/action-plan";
import type { ActionId } from "@/domain/audit/actions";
import type { ReviewedScan } from "@/components/payslip-scanner";
import { calculateAudit, estimateNotice, statusLabels, type AuditResult } from "@/domain/audit/engine";
import { auditInputSchema } from "@/domain/audit/validation";
import { saveAudit, useCloudAccount } from "@/lib/audit-store";
import { asciiDigits } from "@/lib/format";

const fields = [
  { key: "regular", label: "Regular compensation", unit: "BDT", hint: "Regular pay before additions and deductions." },
  { key: "actual", label: "Actual payment", unit: "BDT", hint: "Total amount received for this pay period." },
  { key: "overtimeHours", label: "Overtime hours", unit: "hours", hint: "For example, enter 1.5 for 1 hour 30 minutes." },
  { key: "overtimeRate", label: "Overtime rate", unit: "BDT/hr", hint: "Enter your applicable hourly overtime rate." },
  { key: "allowances", label: "Allowances", unit: "BDT", hint: "Total allowances for this period." },
  { key: "deductions", label: "Deductions", unit: "BDT", hint: "Total deductions recorded on the payslip." },
] as const;

const comparisonFields = [
  { key: "recordedOvertime", label: "Recorded overtime pay", hint: "Overtime amount actually recorded for this period." },
  { key: "expectedDeductions", label: "Expected deductions", hint: "Enter an independently expected total, if known. It replaces recorded deductions in the net estimate." },
] as const;
const zeroFields = ["overtimeHours", "allowances", "deductions"] as const;
const decimal = /^\d+(?:\.\d{1,2})?$|^\.\d{1,2}$/;

export function AuditBreakdown({ result }: { result: AuditResult }) {
  const { t, money } = useLanguage();
  const { input } = result;
  const lines = [
    ["Regular compensation", money(input.regular)],
    [t("Overtime ({hours} h × {rate}/h)", { hours: input.overtimeHours, rate: money(input.overtimeRate) }), money(result.overtime)],
    ["Allowances", money(input.allowances)],
    ["Gross estimate", money(result.gross)],
    ["Deductions used", result.deductionsUsed ? `−${money(result.deductionsUsed)}` : money(0)],
    ["Expected net pay", money(result.expected)],
    ["Actual payment", money(input.actual)],
  ];
  return <>
    <div className={`result-banner ${result.status}`}><span>{t(statusLabels[result.status])}</span><strong>{money(Math.abs(result.difference))}</strong></div>
    <dl className="breakdown">{lines.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}</dl>
    <p className="small audit-percentage">{result.percentage === null ? t("Percentage difference is unavailable because expected net pay is zero.") : t("Signed difference: {value}% of expected net pay.", { value: result.percentage })}</p>
    <AuditFindings findings={result.findings} />
    <p className="notice">{t(estimateNotice)}</p>
  </>;
}

export function AuditForm({ reviewed, onStage }: { reviewed?: ReviewedScan; onStage?: (stage: "Audit" | "Report") => void }) {
  const { t } = useLanguage();
  const cloud = useCloudAccount();
  const synced = cloud.status === "account" && !cloud.guestOverride;
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AuditResult>();
  const [savedId, setSavedId] = useState<string>();
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const [draftActions, setDraftActions] = useState<ActionId[]>([]);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const attemptId = useRef("");
  const prefix = reviewed ? "scanned-" : "";
  const inputId = (name: string) => `${prefix}${name}`;

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const getValue = (key: string) => asciiDigits(String(data.get(key) ?? "").trim());
    const raw = Object.fromEntries(fields.map(({ key }) => {
      const value = getValue(key);
      const zeroAllowed = key === "overtimeRate" && (!getValue("overtimeHours") || Number(getValue("overtimeHours")) === 0)
        || !reviewed && key !== "regular" && key !== "actual";
      return [key, zeroAllowed && value === "" ? 0 : decimal.test(value) ? Number(value) : NaN];
    }));
    const comparisons = Object.fromEntries(comparisonFields.map(({ key }) => {
      const value = getValue(key);
      return [key, !value ? undefined : decimal.test(value) ? Number(value) : NaN];
    }));
    const parsed = auditInputSchema.safeParse({
      ...raw, ...comparisons, period: data.get("period"),
      assumedZero: reviewed ? [] : zeroFields.filter(key => !getValue(key)),
      source: reviewed?.synthetic || data.has("synthetic") ? "synthetic" : reviewed ? "reviewed-scan" : "manual",
    });
    if (!parsed.success) {
      const firstErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        firstErrors[String(issue.path[0])] ??= issue.code === "invalid_type" && issue.path[0] !== "period"
          ? "Enter a number with up to two decimal places." : issue.message;
      }
      setErrors(firstErrors);
      setResult(undefined);
      setMessage("");
      requestAnimationFrame(() => form.querySelector<HTMLElement>(`[name="${Object.keys(firstErrors)[0]}"]`)?.focus());
      return;
    }
    setErrors({});
    setDirty(false);
    setSavedId(undefined);
    attemptId.current = "";
    setDraftActions([]);
    setMessage("");
    setResult(calculateAudit(parsed.data));
    onStage?.("Audit");
    requestAnimationFrame(() => resultTitle.current?.focus());
  }

  async function save() {
    if (!result || dirty || savedId || saving) return;
    setSaving(true);
    try {
      const id = attemptId.current ||= crypto.randomUUID();
      await saveAudit({ id, createdAt: new Date().toISOString(), input: result.input, completedActions: draftActions });
      setSavedId(id);
      setMessage(synced ? "Audit synced to your account." : "Audit saved in this browser.");
      onStage?.("Report");
    } catch {
      setMessage(synced ? "Could not sync this audit. Try again when connected." : "Could not save this audit. Check browser storage or reset audit data in History.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="audit-grid">
    <section className="panel">
      <h2>{t("Pay details")}</h2><p className="small">{t(reviewed ? "Use one pay period. Enter an explicit zero when a field does not apply." : "Use one pay period. Blank overtime hours, allowances and deductions count as zero and are flagged in the findings.")}</p>
      {reviewed?.synthetic && <p className="small"><span className="tag">{t("Synthetic sample")}</span> {t("Excluded from personal analytics.")}</p>}
      <form onSubmit={calculate} onChange={() => { setDirty(true); setMessage(""); onStage?.("Audit"); }} noValidate>
        {Object.keys(errors).length > 0 && <p className="field-error" role="alert">{t("Check the fields marked below before calculating.")}</p>}
        <div className="field period-field">
          <Label htmlFor={inputId("period")}>{t("Pay month")} <span className="required">*</span></Label>
          <Input id={inputId("period")} name="period" type="month" defaultValue={reviewed?.values.period} required aria-invalid={Boolean(errors.period)} aria-describedby={errors.period ? inputId("period-error") : undefined} />
          {errors.period && <p id={inputId("period-error")} className="field-error">{t(errors.period)}</p>}
        </div>
        <div className="field-grid">{fields.map(({ key, label, unit, hint }) => {
          const required = key === "regular" || key === "actual" || Boolean(reviewed && key !== "overtimeRate");
          const id = inputId(key);
          return <div className="field" key={key}>
            <Label htmlFor={id}>{t(label)}{required && <span className="required"> *</span>}</Label>
            <div className="input-unit"><Input id={id} name={key} defaultValue={reviewed?.values[key]} placeholder={reviewed ? "" : "0.00"} inputMode="decimal" required={required} aria-invalid={Boolean(errors[key])} aria-describedby={`${id}-hint${errors[key] ? ` ${id}-error` : ""}`} /><span>{t(unit)}</span></div>
            <p id={`${id}-hint`} className="small">{t(hint)}</p>
            {errors[key] && <p id={`${id}-error`} className="field-error">{t(errors[key])}</p>}
          </div>;
        })}</div>
        <fieldset className="comparison-fields">
          <legend>{t("Additional comparisons")}</legend>
          <div className="field-grid">{comparisonFields.map(({ key, label, hint }) => {
            const id = inputId(key);
            return <div className="field" key={key}>
              <Label htmlFor={id}>{t(label)}</Label>
              <div className="input-unit"><Input id={id} name={key} inputMode="decimal" defaultValue={key === "recordedOvertime" ? reviewed?.values.recordedOvertime : undefined} aria-invalid={Boolean(errors[key])} aria-describedby={`${id}-hint${errors[key] ? ` ${id}-error` : ""}`} /><span>{t("BDT")}</span></div>
              <p id={`${id}-hint`} className="small">{t(hint)}</p>
              {errors[key] && <p id={`${id}-error`} className="field-error">{t(errors[key])}</p>}
            </div>;
          })}</div>
        </fieldset>
        {!reviewed && <label className="scan-check"><input type="checkbox" name="synthetic" /> {t("This audit contains synthetic demo data.")}</label>}
        <Button type="submit" className="action">{t("Calculate compensation")} <ArrowRight /></Button>
      </form>
    </section>
    <section className="panel audit-result">
      <h2 ref={resultTitle} tabIndex={-1}>{t("Audit result")}</h2>
      {result && !dirty ? <>
        <AuditBreakdown result={result} />
        <ActionPlan key={savedId ?? "draft"} result={result} recordId={savedId} draft={draftActions} onDraft={setDraftActions} />
        <div className="actions">
          <Button className="action" onClick={() => void save()} disabled={Boolean(savedId) || saving}><Save /> {t(saving ? "Saving…" : savedId ? "Saved" : "Save audit")}</Button>
          {savedId && <ActionLink href="/reports" variant="outline">{t("View reports")} <ArrowRight /></ActionLink>}
        </div>
      </> : <div className="result-empty"><span className="feature-icon"><Calculator size={23} /></span><p>{t(dirty && result ? "Pay details changed. Calculate again to update the result." : "Enter your pay details to see the calculation and compare it with your payment.")}</p></div>}
      <p role="status" className="small">{t(message)}</p>
      <p className="privacy-line"><LockKeyhole size={15} /> {t(synced ? "Saving syncs reviewed figures and checklist progress. Payslip images and OCR text stay on this device." : "Only saved results go into this browser’s audit history.")}</p>
    </section>
  </div>;
}
