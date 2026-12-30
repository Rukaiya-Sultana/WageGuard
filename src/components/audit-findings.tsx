import { categoryLabels, type Finding } from "@/domain/audit/findings";
import { money } from "@/lib/format";

export function AuditFindings({ findings }: { findings: Finding[] }) {
  return <div className="findings">
    <h3>Discrepancy findings</h3>
    {findings.length === 0 && <p className="small">No differences were found in the comparisons supported by these inputs.</p>}
    {findings.map(finding => <details className="finding" key={finding.category}>
      <summary>
        <span><small>{categoryLabels[finding.category]}</small><strong>{finding.title}</strong></span>
        {finding.difference !== null && <span className="finding-amount">{money(Math.abs(finding.difference))}</span>}
      </summary>
      <div className="finding-details">
        <span className="tag">{finding.certainty}</span>
        <p>{finding.explanation}</p>
        <dl>{finding.evidence.map(({ label, value, unit }) => <div key={label}><dt>{label}</dt><dd>{unit === "BDT" && typeof value === "number" ? money(value) : value}</dd></div>)}</dl>
        <p><strong>Next step.</strong> {finding.nextAction}</p>
      </div>
    </details>)}
  </div>;
}
