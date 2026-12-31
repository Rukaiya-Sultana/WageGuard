"use client";

import { useLanguage } from "@/lib/language";
import { AuditFindings } from "@/components/audit-findings";
import { summarizeHistory } from "@/domain/audit/history";
import type { AuditRecord } from "@/domain/audit/record";
import type { AuditResult } from "@/domain/audit/engine";

export function CompensationChart({ audits, synthetic = false }: { audits: AuditResult[]; synthetic?: boolean }) {
  const { t, money, payMonth, language, number } = useLanguage();
  const visible = audits.slice(-6);
  const largest = Math.max(...visible.flatMap(audit => [audit.expected, audit.input.actual]), 1);
  const step = Math.ceil(largest / 4 / 1000) * 1000;
  const max = step * 4;
  const axis = [4, 3, 2, 1, 0].map(index => index * step);
  return <>
    <div className="legend"><span><i /> {t("Expected pay")}</span><span><i /> {t("Actual payment")}</span></div>
    <div className="trend-chart" aria-hidden="true">
      <div className="trend-axis">{axis.map(value => <span key={value}>{money(value)}</span>)}</div>
      <div className="trend-plot" style={{ gridTemplateColumns: `repeat(${visible.length}, 1fr)` }}>{visible.map(audit => {
        const date = new Date(`${audit.input.period}-01T00:00:00Z`);
        const shortMonth = language === "bn" ? number(date.getUTCMonth() + 1) : new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" }).format(date);
        const shortLabel = synthetic ? shortMonth : `${shortMonth} ${number(date.getUTCFullYear() % 100)}`;
        return <div className="bar-pair" key={audit.input.period} title={t("{period}: {expected} expected, {actual} received", { period: payMonth(audit.input.period), expected: money(audit.expected), actual: money(audit.input.actual) })}>
          <i style={{ height: `${audit.expected / max * 100}%` }} /><i style={{ height: `${audit.input.actual / max * 100}%` }} /><span>{shortLabel}</span>
        </div>;
      })}</div>
    </div>
    <details className="chart-data"><summary>{t(audits.length > visible.length ? "View chart values for all saved months" : "View chart values")}</summary>
      <div className="chart-table-scroll" tabIndex={0} role="region" aria-label={t("Chart data table")}>
      <table><caption className="sr-only">{t(synthetic ? "Synthetic compensation examples" : "Saved monthly compensation")}</caption>
        <thead><tr><th scope="col">{t("Pay month")}</th><th scope="col">{t("Expected")}</th><th scope="col">{t("Received")}</th><th scope="col">{t("Difference %")}</th></tr></thead>
        <tbody>{audits.map(audit => <tr key={audit.input.period}><th scope="row">{payMonth(audit.input.period)}</th><td>{money(audit.expected)}</td><td>{money(audit.input.actual)}</td><td>{audit.percentage === null ? t("N/A") : `${number(audit.percentage)}%`}</td></tr>)}</tbody>
      </table>
      </div>
    </details>
  </>;
}

export function MonthlyAnalytics({ records }: { records: AuditRecord[] }) {
  const { t, money } = useLanguage();
  const summary = summarizeHistory(records);
  return <section className="panel trend">
    <div className="panel-heading"><div><h2>{t("Your monthly compensation")}</h2><p className="small">{t("Latest saved audit per pay month. Up to six months shown in the chart.")}</p></div></div>
    {summary.monthly.length ? <>
      <div className="history-total"><span className="small">{t("Total estimated shortfall")}</span><strong>{money(summary.totalShortfall)}</strong><span className="small">{t(summary.monthly.length === 1 ? "Across {count} saved month" : "Across {count} saved months", { count: summary.monthly.length })}</span></div>
      <CompensationChart audits={summary.monthly} />
      <div className="recurring-categories">
        <h3>{t("Recurring categories")}</h3>
        {summary.recurringCategories.length ? <ul>{summary.recurringCategories.map(item => <li key={item.category}><span>{t(item.label)}</span><span className="tag">{t("{count} months", { count: item.periods.length })}</span></li>)}</ul>
          : <p className="small">{t("A category appears here when a difference is flagged in at least two distinct months.")}</p>}
        {summary.recurringFinding && <AuditFindings findings={[summary.recurringFinding]} />}
      </div>
    </> : <div className="monthly-empty">
      <h3>{t("No personal pay trend yet")}</h3>
      <p className="small">{t("Save an audit using your own figures to start tracking monthly compensation. Synthetic audits are excluded.")}</p>
    </div>}
  </section>;
}
