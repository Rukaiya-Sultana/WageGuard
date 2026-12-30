import { AuditFindings } from "@/components/audit-findings";
import { summarizeHistory } from "@/domain/audit/history";
import type { AuditRecord } from "@/domain/audit/record";
import type { AuditResult } from "@/domain/audit/engine";
import { money, payMonth } from "@/lib/format";

export function CompensationChart({ audits, synthetic = false }: { audits: AuditResult[]; synthetic?: boolean }) {
  const visible = audits.slice(-6);
  const largest = Math.max(...visible.flatMap(audit => [audit.expected, audit.input.actual]), 1);
  const step = Math.ceil(largest / 4 / 1000) * 1000;
  const max = step * 4;
  const axis = [4, 3, 2, 1, 0].map(index => index * step);
  return <>
    <div className="legend"><span><i /> Expected pay</span><span><i /> Actual payment</span></div>
    <div className="trend-chart" aria-hidden="true">
      <div className="trend-axis">{axis.map(value => <span key={value}>{money(value)}</span>)}</div>
      <div className="trend-plot" style={{ gridTemplateColumns: `repeat(${visible.length}, 1fr)` }}>{visible.map(audit => {
        const month = payMonth(audit.input.period);
        return <div className="bar-pair" key={audit.input.period} title={`${month}: ${money(audit.expected)} expected, ${money(audit.input.actual)} received`}>
          <i style={{ height: `${audit.expected / max * 100}%` }} /><i style={{ height: `${audit.input.actual / max * 100}%` }} /><span>{synthetic ? month.slice(0, 3) : `${month.slice(0, 3)} ${audit.input.period.slice(2, 4)}`}</span>
        </div>;
      })}</div>
    </div>
    <details className="chart-data"><summary>View chart values{audits.length > visible.length ? " for all saved months" : ""}</summary>
      <table><caption className="sr-only">{synthetic ? "Synthetic compensation examples" : "Saved monthly compensation"}</caption>
        <thead><tr><th scope="col">Pay month</th><th scope="col">Expected</th><th scope="col">Received</th><th scope="col">Difference %</th></tr></thead>
        <tbody>{audits.map(audit => <tr key={audit.input.period}><th scope="row">{payMonth(audit.input.period)}</th><td>{money(audit.expected)}</td><td>{money(audit.input.actual)}</td><td>{audit.percentage === null ? "N/A" : `${audit.percentage}%`}</td></tr>)}</tbody>
      </table>
    </details>
  </>;
}

export function MonthlyAnalytics({ records }: { records: AuditRecord[] }) {
  const summary = summarizeHistory(records);
  return <section className="panel trend">
    <div className="panel-heading"><div><h2>Your monthly compensation</h2><p className="small">Latest saved audit per pay month. Up to six months shown in the chart.</p></div></div>
    {summary.monthly.length ? <>
      <div className="history-total"><span className="small">Total estimated shortfall</span><strong>{money(summary.totalShortfall)}</strong><span className="small">Across {summary.monthly.length} saved {summary.monthly.length === 1 ? "month" : "months"}</span></div>
      <CompensationChart audits={summary.monthly} />
      <div className="recurring-categories">
        <h3>Recurring categories</h3>
        {summary.recurringCategories.length ? <ul>{summary.recurringCategories.map(item => <li key={item.category}><span>{item.label}</span><span className="tag">{item.periods.length} months</span></li>)}</ul>
          : <p className="small">A category appears here when a difference is flagged in at least two distinct months.</p>}
        {summary.recurringFinding && <AuditFindings findings={[summary.recurringFinding]} />}
      </div>
    </> : <div className="monthly-empty">
      <h3>No personal pay trend yet</h3>
      <p className="small">Save an audit using your own figures to start tracking monthly compensation. Synthetic audits are excluded.</p>
    </div>}
  </section>;
}
