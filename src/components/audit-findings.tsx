"use client";

import { useLanguage } from "@/lib/language";
import { categoryLabels, type Finding } from "@/domain/audit/findings";

export function AuditFindings({ findings }: { findings: Finding[] }) {
  const { t, money, number, payMonth } = useLanguage();
  return <div className="findings">
    <h3>{t("Discrepancy findings")}</h3>
    {findings.length === 0 && <p className="small">{t("No differences were found in the comparisons supported by these inputs.")}</p>}
    {findings.map(finding => <details className="finding" key={finding.category}>
      <summary>
        <span><small>{t(categoryLabels[finding.category])}</small><strong>{t(finding.title)}</strong></span>
        {finding.difference !== null && <span className="finding-amount">{money(Math.abs(finding.difference))}</span>}
      </summary>
      <div className="finding-details">
        <span className="tag">{t(finding.certainty)}</span>
        <p>{t(finding.explanation)}</p>
        <dl>{finding.evidence.map(({ label, value, unit }) => <div key={label}><dt>{/^\d{4}-\d{2}$/.test(label) ? payMonth(label) : t(label)}</dt><dd>{typeof value === "number" ? unit === "BDT" ? money(value) : number(value) : t(value)}</dd></div>)}</dl>
        <p><strong>{t("Next step.")}</strong> {t(finding.nextAction)}</p>
      </div>
    </details>)}
  </div>;
}
