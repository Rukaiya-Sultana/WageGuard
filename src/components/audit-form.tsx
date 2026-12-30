"use client";

import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, Calculator, LockKeyhole, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ActionLink } from "@/components/brand";
import { calculateAudit, estimateNotice, statusLabels, type AuditResult } from "@/domain/audit/engine";
import { auditInputSchema } from "@/domain/audit/validation";
import { saveAudit } from "@/lib/audit-store";
import { money } from "@/lib/format";

const fields = [
  { key: "regular", label: "Regular compensation", unit: "BDT", hint: "Regular pay before additions and deductions." },
  { key: "actual", label: "Actual payment", unit: "BDT", hint: "Total amount received for this pay period." },
  { key: "overtimeHours", label: "Overtime hours", unit: "hours", hint: "For example, enter 1.5 for 1 hour 30 minutes." },
  { key: "overtimeRate", label: "Overtime rate", unit: "BDT/hr", hint: "Enter your applicable hourly overtime rate." },
  { key: "allowances", label: "Allowances", unit: "BDT", hint: "Total allowances for this period." },
  { key: "deductions", label: "Deductions", unit: "BDT", hint: "Total deductions for this period." },
] as const;

export function AuditBreakdown({ result }: { result: AuditResult }) {
  const { input } = result;
  const lines = [
    ["Regular compensation", money(input.regular)],
    [`Overtime (${input.overtimeHours} h × ${money(input.overtimeRate)}/h)`, money(result.overtime)],
    ["Allowances", money(input.allowances)],
    ["Gross estimate", money(result.gross)],
    ["Deductions", input.deductions ? `−${money(input.deductions)}` : money(0)],
    ["Expected net pay", money(result.expected)],
    ["Actual payment", money(input.actual)],
  ];
  return <>
    <div className={`result-banner ${result.status}`}><span>{statusLabels[result.status]}</span><strong>{money(Math.abs(result.difference))}</strong></div>
    <dl className="breakdown">{lines.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <p className="notice">{estimateNotice}</p>
  </>;
}

export function AuditForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AuditResult>();
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const id = useRef("");
  const resultTitle = useRef<HTMLHeadingElement>(null);

  function calculate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const raw = Object.fromEntries(fields.map(({ key }) => {
      const value = String(data.get(key) ?? "").trim();
      const optional = key !== "regular" && key !== "actual";
      return [key, optional && value === "" ? 0 : /^\d+(?:\.\d{1,2})?$|^\.\d{1,2}$/.test(value) ? Number(value) : NaN];
    }));
    const parsed = auditInputSchema.safeParse({ ...raw, period: data.get("period") });
    if (!parsed.success) {
      const firstErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        firstErrors[String(issue.path[0])] ??= issue.code === "invalid_type" && issue.path[0] !== "period"
          ? "Enter a number with up to two decimal places." : issue.message;
      }
      setErrors(firstErrors);
      setResult(undefined);
      setMessage("");
      form.querySelector<HTMLElement>(`[name="${Object.keys(firstErrors)[0]}"]`)?.focus();
      return;
    }
    id.current = "";
    setErrors({});
    setDirty(false);
    setSaved(false);
    setMessage("");
    setResult(calculateAudit(parsed.data));
    requestAnimationFrame(() => resultTitle.current?.focus());
  }

  function save() {
    if (!result || dirty) return;
    try {
      id.current ||= crypto.randomUUID();
      saveAudit({ id: id.current, createdAt: new Date().toISOString(), input: result.input });
      setSaved(true);
      setMessage("Audit saved in this browser.");
    } catch {
      setMessage("Could not save this audit. Check browser storage or reset audit data in History.");
    }
  }

  return <div className="audit-grid">
    <section className="panel">
      <h2>Pay details</h2><p className="small">Use figures from the same pay period. Blank optional amounts count as zero.</p>
      <form onSubmit={calculate} onChange={() => { setDirty(true); setMessage(""); }} noValidate>
        <div className="field period-field">
          <Label htmlFor="period">Pay month <span className="required">*</span></Label>
          <Input id="period" name="period" type="month" required aria-invalid={Boolean(errors.period)} aria-describedby={errors.period ? "period-error" : undefined} />
          {errors.period && <p id="period-error" className="field-error">{errors.period}</p>}
        </div>
        <div className="field-grid">{fields.map(({ key, label, unit, hint }) => {
          const required = key === "regular" || key === "actual";
          return <div className="field" key={key}>
            <Label htmlFor={key}>{label}{required && <span className="required"> *</span>}</Label>
            <div className="input-unit"><Input id={key} name={key} placeholder="0.00" inputMode="decimal" required={required} aria-invalid={Boolean(errors[key])} aria-describedby={`${key}-hint${errors[key] ? ` ${key}-error` : ""}`} /><span>{unit}</span></div>
            <p id={`${key}-hint`} className="small">{hint}</p>
            {errors[key] && <p id={`${key}-error`} className="field-error">{errors[key]}</p>}
          </div>;
        })}</div>
        <Button type="submit" className="action">Calculate compensation <ArrowRight /></Button>
      </form>
    </section>
    <section className="panel audit-result">
      <h2 ref={resultTitle} tabIndex={-1}>Audit result</h2>
      {result && !dirty ? <>
        <AuditBreakdown result={result} />
        <div className="actions">
          <Button className="action" onClick={save} disabled={saved}><Save /> {saved ? "Saved" : "Save audit"}</Button>
          {saved && <ActionLink href="/reports" variant="outline">View reports <ArrowRight /></ActionLink>}
        </div>
      </> : <div className="result-empty"><span className="feature-icon"><Calculator size={23} /></span><p>{dirty && result ? "Pay details changed. Calculate again to update the result." : "Enter your pay details to see the calculation and compare it with your payment."}</p></div>}
      <p role="status" className="small">{message}</p>
      <p className="privacy-line"><LockKeyhole size={15} /> Only saved results go into this browser’s audit history.</p>
    </section>
  </div>;
}
