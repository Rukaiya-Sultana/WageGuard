"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { portfolioLimit, buildPortfolio, portfolioMethod } from "@/domain/audit/portfolio";
import { useAudits } from "@/lib/audit-store";
import { downloadPortfolio } from "@/lib/portfolio-report";
import { useLanguage } from "@/lib/language";

export function EvidencePortfolio() {
  const { t, payMonth, money } = useLanguage();
  const { records } = useAudits();
  const [source, setSource] = useState<"personal" | "synthetic">("personal");
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const options = records.filter(record => (record.input.source === "synthetic") === (source === "synthetic"));
  const report = buildPortfolio(options.filter(record => selected.includes(record.id)), source);

  async function download() {
    setBusy(true);
    setError(false);
    try { await downloadPortfolio(report); } catch { setError(true); }
    finally { setBusy(false); }
  }

  return <section className="panel portfolio">
    <div className="panel-heading"><div><h2>{t("Worker evidence portfolio")}</h2>
      <p className="small">{t("Choose saved audits across pay periods and download one consolidated PDF.")}</p></div>
      {source === "synthetic" && <span className="tag">{t("Synthetic data")}</span>}
    </div>
    <label className="field">{t("Data source")}<select value={source} onChange={event => { setSource(event.target.value === "synthetic" ? "synthetic" : "personal"); setSelected([]); }}>
      <option value="personal">{t("Personal")}</option><option value="synthetic">{t("Synthetic")}</option>
    </select></label>
    {options.length ? <fieldset><legend>{t("Choose saved audits")}</legend><div className="portfolio-list">
      {options.map(record => <label className="scan-check" key={record.id}>
        <input type="checkbox" checked={selected.includes(record.id)} disabled={!selected.includes(record.id) && selected.length >= portfolioLimit} onChange={event => setSelected(event.target.checked ? [...selected, record.id] : selected.filter(id => id !== record.id))} />
        <span>{payMonth(record.input.period)} · {money(record.input.actual)} <small>{record.createdAt.slice(0, 10)}</small></span>
      </label>)}
    </div></fieldset> : <p className="small">{t("No saved audits in this source yet.")}</p>}
    {report.rows.length > 0 && <>
      <dl className="breakdown">
        <div><dt>{t("Expected net pay")}</dt><dd>{money(report.totalExpected)}</dd></div>
        <div><dt>{t("Actual payment")}</dt><dd>{money(report.totalActual)}</dd></div>
        <div><dt>{t("Total estimated shortfall")}</dt><dd>{money(report.totalShortfall)}</dd></div>
        <div><dt>{t("Checklist progress")}</dt><dd>{t("{count} of {total} steps complete", { count: report.stepsComplete, total: report.stepsTotal })}</dd></div>
        <div><dt>{t("Recurring categories")}</dt><dd>{report.recurringCategories.map(item => t(item.label)).join(", ") || t("None identified")}</dd></div>
      </dl>
      <p className="small">{t(portfolioMethod)}</p>
      <Button className="action" disabled={busy} onClick={() => void download()}><Download /> {t(busy ? "Preparing…" : "Download portfolio PDF")}</Button>
    </>}
    {error && <p role="alert" className="notice">{t("The report could not be downloaded. Please try again.")}</p>}
  </section>;
}
