"use client";

import { ArrowRight, Banknote, ChartNoAxesColumnIncreasing, CircleAlert, Plus } from "lucide-react";
import { ActionLink } from "@/components/brand";
import { PageHeading } from "@/components/page-heading";
import { RecordList } from "@/components/audit-records";
import { CompensationChart, MonthlyAnalytics } from "@/components/monthly-analytics";
import { calculateAudit } from "@/domain/audit/engine";
import { useAudits } from "@/lib/audit-store";
import { money, payMonth } from "@/lib/format";
import { syntheticAudits } from "@/lib/synthetic";

export function Dashboard() {
  const { records, error } = useAudits();
  const personal = records.filter(record => record.input.source !== "synthetic");
  const latest = personal[0] ? calculateAudit(personal[0].input) : undefined;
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
    {!error && <MonthlyAnalytics records={records} />}
    <section className="panel"><div className="panel-heading"><h2>Recent audits</h2><ActionLink href="/history" variant="outline">View history <ArrowRight /></ActionLink></div>
      {error ? <p className="notice" role="status">Saved audits could not be read. Check browser storage in History.</p> : <RecordList records={records.slice(0, 3)} />}
    </section>
    <section className="panel trend">
      <div className="panel-heading"><div><h2>Demo pay trends</h2><p className="small">Illustrative pay periods · January–June 2026</p></div><span className="tag">Synthetic data</span></div>
      <CompensationChart audits={syntheticAudits} synthetic />
    </section>
  </>;
}
