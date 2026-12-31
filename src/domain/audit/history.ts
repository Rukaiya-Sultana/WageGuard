import { calculateAudit } from "./engine";
import { categoryLabels, type Finding } from "./findings";
import type { AuditRecord } from "./record";
import { toScaled } from "./validation";

export function latestMonths(records: readonly AuditRecord[], source: "personal" | "synthetic" = "personal") {
  const byPeriod = new Map<string, AuditRecord>();
  for (const record of records) {
    if ((record.input.source === "synthetic") !== (source === "synthetic")) continue;
    const current = byPeriod.get(record.input.period);
    if (!current || Date.parse(current.createdAt) < Date.parse(record.createdAt)) byPeriod.set(record.input.period, record);
  }
  return [...byPeriod.values()].sort((a, b) => a.input.period.localeCompare(b.input.period));
}

export function summarizeHistory(records: readonly AuditRecord[], source: "personal" | "synthetic" = "personal") {
  const completedCount = records.filter(record => (record.input.source === "synthetic") === (source === "synthetic")).length;
  const monthly = latestMonths(records, source).map(record => calculateAudit(record.input));
  const shortfalls = monthly.filter(audit => audit.difference > 0);
  const totalShortfall = shortfalls.reduce((sum, audit) => sum + toScaled(audit.difference), 0) / 100;
  const totalExpected = monthly.reduce((sum, audit) => sum + toScaled(audit.expected), 0) / 100;
  const totalActual = monthly.reduce((sum, audit) => sum + toScaled(audit.input.actual), 0) / 100;
  const recurringCategories = (["compensation", "overtime", "deductions"] as const).map(category => ({
    category,
    label: categoryLabels[category],
    periods: monthly.filter(audit => audit.findings.some(finding =>
      finding.category === category && finding.difference !== 0 && finding.difference !== null)).map(audit => audit.input.period),
  })).filter(item => item.periods.length >= 2);
  const recurringFinding: Finding | undefined = shortfalls.length >= 2 ? {
    title: "Estimated shortfall in multiple pay months",
    category: "recurrence",
    difference: totalShortfall,
    explanation: "At least two distinct saved months show a net shortfall. This pattern may include estimates with incomplete inputs and does not establish a shared cause.",
    evidence: shortfalls.map(audit => ({ label: audit.input.period, value: audit.difference, unit: "BDT" })),
    nextAction: "Compare the underlying records for these months and check recurring line items independently.",
    certainty: "Pattern across saved months",
  } : undefined;
  return { monthly, totalShortfall, totalExpected, totalActual, completedCount, recurringCategories, recurringFinding };
}
