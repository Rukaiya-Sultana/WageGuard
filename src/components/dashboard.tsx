"use client";

import { ArrowRight, Banknote, ChartNoAxesColumnIncreasing, CircleAlert, Plus } from "lucide-react";
import { ActionLink } from "@/components/brand";
import { PageHeading } from "@/components/page-heading";
import { RecordList } from "@/components/audit-records";
import { calculateAudit } from "@/domain/audit/engine";
import { useAudits } from "@/lib/audit-store";
import { money, payMonth } from "@/lib/format";
import { syntheticAudits } from "@/lib/synthetic";

export function Dashboard() {
  const { records, error } = useAudits();
  const latest = records[0] ? calculateAudit(records[0].input) : undefined;
  const metrics = [
    { label: "Expected net pay", value: latest?.expected, icon: ChartNoAxesColumnIncreasing },
    { label: "Actual payment", value: latest?.input.actual, icon: Banknote },
    { label: "Potential shortfall", value: latest ? Math.max(0, latest.difference) : undefined, icon: CircleAlert },
  ];
  return <>
    <PageHeading label="YOUR WORKSPACE" title="Compensation overview" description={latest ? `Latest saved audit · ${payMonth(latest.input.period)}` : "Check your pay and track the audits you save on this browser."} action={<ActionLink href="/audit"><Plus /> Start new audit</ActionLink>} />
    <div className="metrics">{metrics.map(({ label, value, icon: Icon }) => <section key={label} className="panel metric">
      <div><h2>{label}</h2><strong>{value === undefined ? "—" : money(value)}</strong></div><span className="feature-icon"><Icon size={19} /></span>
    </section>)}</div>
    <section className="panel trend">
      <div className="panel-heading"><div><h2>Pay over time</h2><p className="small">Illustrative pay periods · January–June 2026</p></div><span className="tag">Synthetic data</span></div>
      <div className="legend"><span><i /> Expected pay</span><span><i /> Actual payment</span></div>
      <div className="trend-chart" aria-hidden="true">
        <div className="trend-axis">{[24000, 18000, 12000, 6000, 0].map(value => <span key={value}>{money(value)}</span>)}</div>
        <div className="trend-plot">{syntheticAudits.map(audit => <div className="bar-pair" key={audit.input.period} title={`${payMonth(audit.input.period)}: ${money(audit.expected)} expected, ${money(audit.input.actual)} received`}>
          <i style={{ height: `${audit.expected / 240}%` }} /><i style={{ height: `${audit.input.actual / 240}%` }} /><span>{payMonth(audit.input.period).slice(0, 3)}</span>
        </div>)}</div>
      </div>
      <details className="chart-data"><summary>View chart values</summary><table><caption className="sr-only">Synthetic compensation examples</caption><thead><tr><th scope="col">Pay month</th><th scope="col">Expected</th><th scope="col">Received</th></tr></thead><tbody>{syntheticAudits.map(audit => <tr key={audit.input.period}><th scope="row">{payMonth(audit.input.period)}</th><td>{money(audit.expected)}</td><td>{money(audit.input.actual)}</td></tr>)}</tbody></table></details>
    </section>
    <section className="panel"><div className="panel-heading"><h2>Recent audits</h2><ActionLink href="/history" variant="outline">View history <ArrowRight /></ActionLink></div>
      {error ? <p className="notice" role="status">Saved audits could not be read. Check browser storage in History.</p> : <RecordList records={records.slice(0, 3)} />}
    </section>
  </>;
}
