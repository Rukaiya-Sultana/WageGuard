"use client";

import { useState } from "react";
import { ArrowRight, Download, FileText, LockKeyhole } from "lucide-react";
import { ActionLink } from "@/components/brand";
import { AuditBreakdown } from "@/components/audit-form";
import { MonthlyAnalytics } from "@/components/monthly-analytics";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { calculateAudit, statusLabels } from "@/domain/audit/engine";
import { categoryLabels } from "@/domain/audit/findings";
import { summarizeHistory } from "@/domain/audit/history";
import type { AuditRecord } from "@/domain/audit/record";
import { resetAudits, useAudits } from "@/lib/audit-store";
import { money, payMonth } from "@/lib/format";
import { downloadReport } from "@/lib/report";

export function RecordList({ records, reports = false }: { records: AuditRecord[]; reports?: boolean }) {
  const [pending, setPending] = useState<string>();
  const [message, setMessage] = useState("");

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
    <h3>{reports ? "No reports to download yet" : "No saved audits yet"}</h3>
    <p>Calculate and save a wage audit to see it here.</p>
    <ActionLink href="/audit" variant="outline">Start an audit <ArrowRight /></ActionLink>
  </div>;

  return <><ul className="record-list">{records.map(record => {
    const result = calculateAudit(record.input);
    return <li key={record.id}>
      <div><strong>{payMonth(record.input.period)}</strong> {record.input.source === "synthetic" && <span className="tag">Synthetic</span>}<span className={`record-status ${result.status}`}>{statusLabels[result.status]}{result.percentage === null ? "" : ` · ${result.percentage}% difference`}</span></div>
      <div className="record-actions"><span>{money(result.input.actual)} received</span>
        {reports ? <Button variant="outline" className="action" disabled={Boolean(pending)} onClick={() => void exportAudit(record)}><Download /> {pending === record.id ? "Preparing…" : "Download PDF"}</Button>
          : <Dialog><DialogTrigger asChild><Button variant="outline" className="action">View audit</Button></DialogTrigger>
            <DialogContent className="audit-dialog"><DialogHeader><DialogTitle>{payMonth(record.input.period)}</DialogTitle><DialogDescription>{record.input.source === "synthetic" ? "Saved synthetic compensation figures" : record.input.source === "reviewed-scan" ? "Saved reviewed scan and worker-confirmed figures" : "Saved worker-entered compensation figures"}</DialogDescription></DialogHeader><AuditBreakdown result={result} /></DialogContent></Dialog>}
      </div>
    </li>;
  })}</ul><p role="status" className="small">{message}</p></>;
}

export function AuditRecords({ reports = false }: { reports?: boolean }) {
  const { records, error } = useAudits();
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

  function reset() {
    try {
      resetAudits();
      setPeriod("");
      setCategory("");
      setSource("");
      setMessage("Audit history cleared from this browser.");
      setOpen(false);
    } catch {
      setMessage("Could not clear audit history. Check your browser’s site data settings.");
      setOpen(false);
    }
  }

  return <>
    <section className="panel">
      <h2>{reports ? "Available reports" : "Saved audits"}</h2>
      {!reports && records.length > 0 && <div className="history-filters">
        <label>Pay month<select value={period} onChange={event => setPeriod(event.target.value)}><option value="">All months</option>{periods.map(item => <option key={item} value={item}>{payMonth(item)}</option>)}</select></label>
        <label>Finding category<select value={category} onChange={event => setCategory(event.target.value)}><option value="">All categories</option>{Object.entries(categoryLabels).filter(([key]) => key !== "recurrence").map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
        <label>Data source<select value={source} onChange={event => setSource(event.target.value)}><option value="">All sources</option><option value="personal">Personal</option><option value="synthetic">Synthetic</option></select></label>
      </div>}
      {error ? <p className="notice" role="status">Browser audit storage could not be read. Check browser settings or use the reset in <a className="text-link" href="/history#privacy">History</a>.</p>
        : !reports && records.length > 0 && filtered.length === 0 ? <p className="monthly-empty" role="status">No saved audits match these filters.</p>
          : <RecordList records={reports ? records : filtered} reports={reports} />}
    </section>
    {!reports && !error && <MonthlyAnalytics records={records} />}
    {!reports && <section className="panel privacy-panel" id="privacy">
      <div><h2><LockKeyhole size={19} /> Privacy and data</h2><p>Saved audit figures are kept in this browser profile without encryption. Anyone with access to this profile may be able to read them. Reset removes the saved records from this browser. Downloaded PDFs remain where you saved them.</p><p role="status" className="small">{message}</p></div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button className="action" variant="destructive" disabled={!records.length && !error}>Reset audit data</Button></DialogTrigger>
        <DialogContent><DialogHeader><DialogTitle>Clear saved audit history?</DialogTitle><DialogDescription>This permanently removes WageGuard’s saved audits from this browser profile.</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" className="action" onClick={() => setOpen(false)}>Cancel</Button><Button variant="destructive" className="action" onClick={reset}>Clear audit history</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </section>}
  </>;
}
