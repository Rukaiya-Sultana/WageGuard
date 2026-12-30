"use client";

import { useLanguage } from "@/lib/language";
import { ArrowRight, Banknote, ChartNoAxesColumnIncreasing, CircleAlert, Plus } from "lucide-react";
import { ActionLink } from "@/components/brand";
import { PageHeading } from "@/components/page-heading";
import { RecordList } from "@/components/audit-records";
import { CompensationChart, MonthlyAnalytics } from "@/components/monthly-analytics";
import { Impact } from "@/components/impact";
import { calculateAudit } from "@/domain/audit/engine";
import { useAudits } from "@/lib/audit-store";
import { syntheticAudits } from "@/lib/synthetic";

export function Dashboard() {
  const { t, money, payMonth } = useLanguage();
  const { records, error } = useAudits();
  const personal = records.filter(record => record.input.source !== "synthetic");
  const latest = personal[0] ? calculateAudit(personal[0].input) : undefined;
  const metrics = [
    { label: "Expected net pay", value: latest?.expected, icon: ChartNoAxesColumnIncreasing },
    { label: "Actual payment", value: latest?.input.actual, icon: Banknote },
    { label: "Potential shortfall", value: latest ? Math.max(0, latest.difference) : undefined, icon: CircleAlert },
  ];
  return <>
    <PageHeading label="YOUR WORKSPACE" title="Compensation overview" description={latest ? t("Latest saved audit · {period}", { period: payMonth(latest.input.period) }) : "Check your pay and track the audits you save on this browser."} action={<ActionLink href="/audit"><Plus /> {t("Start new audit")}</ActionLink>} />
    <div className="metrics">{metrics.map(({ label, value, icon: Icon }) => <section key={label} className="panel metric">
      <div><h2>{t(label)}</h2><strong>{value === undefined ? "—" : money(value)}</strong></div><span className="feature-icon"><Icon size={19} /></span>
    </section>)}</div>
    <Impact />
    {!error && <MonthlyAnalytics records={records} />}
    <section className="panel"><div className="panel-heading"><h2>{t("Recent audits")}</h2><ActionLink href="/history" variant="outline">{t("View history")} <ArrowRight /></ActionLink></div>
      {error ? <p className="notice" role="status">{t("Saved audits could not be read. Check browser storage in History.")}</p> : <RecordList records={records.slice(0, 3)} />}
    </section>
    <section className="panel trend">
      <div className="panel-heading"><div><h2>{t("Demo pay trends")}</h2><p className="small">{t("Illustrative pay periods · January–June 2026")}</p></div><span className="tag">{t("Synthetic data")}</span></div>
      <CompensationChart audits={syntheticAudits} synthetic />
    </section>
  </>;
}
