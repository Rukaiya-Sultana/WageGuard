"use client";

import { clearLanguage, useLanguage } from "@/lib/language";
import { useRef, useState } from "react";
import { ArrowRight, Download, FileText, LockKeyhole } from "lucide-react";
import { ActionLink } from "@/components/brand";
import { AuditBreakdown } from "@/components/audit-form";
import { ActionPlan } from "@/components/action-plan";
import { MonthlyAnalytics } from "@/components/monthly-analytics";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { calculateAudit, statusLabels } from "@/domain/audit/engine";
import { categoryLabels } from "@/domain/audit/findings";
import { summarizeHistory } from "@/domain/audit/history";
import type { AuditRecord } from "@/domain/audit/record";
import { deleteAudit, resetAudits, useAudits, useCloudAccount } from "@/lib/audit-store";
import { downloadReport } from "@/lib/report";

export function RecordList({ records, reports = false, manage = false }: { records: AuditRecord[]; reports?: boolean; manage?: boolean }) {
  const { t, money, payMonth } = useLanguage();
  const [pending, setPending] = useState<string>();
  const [message, setMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AuditRecord>();
  const list = useRef<HTMLUListElement>(null);
  const emptyHeading = useRef<HTMLHeadingElement>(null);
  const lastDelete = useRef<HTMLButtonElement>(null);

  async function remove() {
    if (!deleteTarget) return;
    try {
      await deleteAudit(deleteTarget.id);
      setMessage("Audit deleted.");
    } catch {
      setMessage("Could not delete this audit. Check your browser’s site data settings.");
    } finally {
      setDeleteTarget(undefined);
    }
  }

  async function exportAudit(record: AuditRecord) {
    setPending(record.id);
    setMessage("");
    try {
      const context = record.input.source === "synthetic" ? undefined : summarizeHistory(records).recurringFinding;
      const recurrence = context?.evidence.some(item => item.label === record.input.period) && calculateAudit(record.input).difference > 0 ? context : undefined;
      await downloadReport(record, recurrence);
    } catch {
      setMessage("The report could not be downloaded. Please try again.");
    } finally {
      setPending(undefined);
    }
  }

  if (!records.length) return <div className="empty-state"><span className="feature-icon"><FileText size={22} /></span>
    <h3 ref={emptyHeading} tabIndex={-1}>{t(reports ? "No reports to download yet" : "No saved audits yet")}</h3>
    <p>{t("Calculate and save a wage audit to see it here.")}</p>
    <ActionLink href="/audit" variant="outline">{t("Start an audit")} <ArrowRight /></ActionLink>
    <p role="status" className="small">{t(message)}</p>
  </div>;

  return <><ul className="record-list" ref={list} tabIndex={-1}>{records.map(record => {
    const result = calculateAudit(record.input);
    return <li key={record.id}>
      <div><strong>{payMonth(record.input.period)}</strong> {record.input.source === "synthetic" && <span className="tag">{t("Synthetic")}</span>}<span className={`record-status ${result.status}`}>{t(statusLabels[result.status])}{result.percentage === null ? "" : ` · ${t("{value}% difference", { value: result.percentage })}`}</span></div>
      <div className="record-actions"><span>{t("{received} received", { received: money(result.input.actual) })}</span>
        {reports ? <Button variant="outline" className="action" disabled={Boolean(pending)} onClick={() => void exportAudit(record)}><Download /> {t(pending === record.id ? "Preparing…" : "Download PDF")}</Button>
          : <Dialog><DialogTrigger asChild><Button variant="outline" className="action">{t("View audit")}</Button></DialogTrigger>
            <DialogContent className="audit-dialog" showCloseButton={false}>
              <DialogHeader><DialogTitle>{payMonth(record.input.period)}</DialogTitle><DialogDescription>{t(record.input.source === "synthetic" ? "Saved synthetic compensation figures" : record.input.source === "reviewed-scan" ? "Saved reviewed scan and worker-confirmed figures" : "Saved worker-entered compensation figures")}</DialogDescription></DialogHeader>
              <AuditBreakdown result={result} /><ActionPlan result={result} recordId={record.id} />
              <DialogClose asChild><Button variant="outline" className="action">{t("Close")}</Button></DialogClose>
            </DialogContent></Dialog>}
        {manage && <Button variant="ghost" className="action delete-record" onClick={event => { lastDelete.current = event.currentTarget; setDeleteTarget(record); }}>{t("Delete audit")}</Button>}
      </div>
    </li>;
  })}</ul><p role="status" className="small">{t(message)}</p>
    {manage && <Dialog open={Boolean(deleteTarget)} onOpenChange={open => { if (!open) setDeleteTarget(undefined); }}>
      <DialogContent showCloseButton={false} onCloseAutoFocus={event => {
        event.preventDefault();
        if (lastDelete.current?.isConnected) lastDelete.current.focus();
        else (list.current ?? emptyHeading.current)?.focus();
      }}>
        <DialogHeader><DialogTitle>{t("Delete this saved audit?")}</DialogTitle><DialogDescription>{t("This removes the selected audit and its action checklist from this browser. Downloaded files remain.")}</DialogDescription></DialogHeader>
        <DialogFooter><Button className="action" variant="outline" onClick={() => setDeleteTarget(undefined)}>{t("Cancel")}</Button><Button className="action" variant="destructive" onClick={() => void remove()}>{t("Delete audit")}</Button></DialogFooter>
      </DialogContent>
    </Dialog>}
  </>;
}

export function AuditRecords({ reports = false }: { reports?: boolean }) {
  const { t, payMonth } = useLanguage();
  const { records, error } = useAudits();
  const cloud = useCloudAccount();
  const synced = cloud.status === "account" && !cloud.guestOverride;
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [period, setPeriod] = useState("");
  const [category, setCategory] = useState("");
  const [source, setSource] = useState("");
  const periods = [...new Set(records.map(record => record.input.period))].sort().reverse();
  const filtered = records.filter(record => (
    (!period || record.input.period === period)
    && (!category || calculateAudit(record.input).findings.some(finding => finding.category === category))
    && (!source || (record.input.source === "synthetic" ? "synthetic" : "personal") === source)
  ));

  async function reset() {
    try {
      await resetAudits();
      if (!synced) clearLanguage();
      setPeriod("");
      setCategory("");
      setSource("");
      setMessage(synced ? "Synced audit history cleared." : "Audit history cleared from this browser.");
      setOpen(false);
    } catch {
      setMessage("Could not clear audit history. Check your browser’s site data settings.");
      setOpen(false);
    }
  }

  return <>
    <section className="panel">
      <h2>{t(reports ? "Available reports" : "Saved audits")}</h2>
      {reports && <p className="small">{t("PDF files are currently in English.")}</p>}
      {!reports && records.length > 0 && <div className="history-filters">
        <label>{t("Pay month")}<select value={period} onChange={event => setPeriod(event.target.value)}><option value="">{t("All months")}</option>{periods.map(item => <option key={item} value={item}>{payMonth(item)}</option>)}</select></label>
        <label>{t("Finding category")}<select value={category} onChange={event => setCategory(event.target.value)}><option value="">{t("All categories")}</option>{Object.entries(categoryLabels).filter(([key]) => key !== "recurrence").map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}</select></label>
        <label>{t("Data source")}<select value={source} onChange={event => setSource(event.target.value)}><option value="">{t("All sources")}</option><option value="personal">{t("Personal")}</option><option value="synthetic">{t("Synthetic")}</option></select></label>
      </div>}
      {error ? <p className="notice" role="status">{t("Browser audit storage could not be read. Check browser settings or use the reset in")} <a className="text-link" href="/history#privacy">{t("History")}</a>.</p>
        : !reports && records.length > 0 && filtered.length === 0 ? <p className="monthly-empty" role="status">{t("No saved audits match these filters.")}</p>
          : <RecordList records={reports ? records : filtered} reports={reports} manage={!reports} />}
    </section>
    {!reports && !error && <MonthlyAnalytics records={records} />}
    {!reports && <section className="panel privacy-panel" id="privacy">
      <div><h2><LockKeyhole size={19} /> {t("Privacy and data")}</h2><p>{t(synced ? "These reviewed figures and checklist steps are synced with your account. Guest records and downloaded PDFs are kept separately." : "Saved audit figures are kept in this browser profile without encryption. Anyone with access to this profile may be able to read them. Reset removes the saved records from this browser. Downloaded PDFs remain where you saved them.")}</p>{!synced && <p>{t("Reset also clears checklist progress and the saved language preference.")}</p>}<p role="status" className="small">{t(message)}</p></div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button className="action" variant="destructive">{t(synced ? "Clear synced audit data" : "Reset audit data")}</Button></DialogTrigger>
        <DialogContent showCloseButton={false}><DialogHeader><DialogTitle>{t(synced ? "Permanently clear synced audits?" : "Clear saved audit history?")}</DialogTitle><DialogDescription>{t(synced ? "This removes all synced audits and checklist progress from your account." : "This permanently removes WageGuard’s saved audits from this browser profile.")} {!synced && t("Reset also clears checklist progress and the saved language preference.")}</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" className="action" onClick={() => setOpen(false)}>{t("Cancel")}</Button><Button variant="destructive" className="action" onClick={() => void reset()}>{t("Clear audit history")}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </section>}
  </>;
}
