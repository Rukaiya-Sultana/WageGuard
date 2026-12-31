import { buildActionPlan } from "./actions";
import { calculateAudit } from "./engine";
import { latestMonths, summarizeHistory } from "./history";
import type { AuditRecord } from "./record";
import { toScaled } from "./validation";

export const portfolioLimit = 120;
export const portfolioMethod = "Uses the newest selected audit per pay month. Total shortfall sums only positive monthly net differences. Recurring categories require at least two months.";

export function buildPortfolio(records: readonly AuditRecord[], source: "personal" | "synthetic") {
  const chosen = latestMonths(records, source);
  const summary = summarizeHistory(chosen, source);
  const rows = chosen.map(record => {
    const result = calculateAudit(record.input);
    const steps = buildActionPlan(result);
    const completed = steps.filter(step => record.completedActions?.includes(step.id)).length;
    return { period: record.input.period, result, completed, steps: steps.length };
  });
  return {
    ...summary, rows, source,
    netDifference: (toScaled(summary.totalExpected) - toScaled(summary.totalActual)) / 100,
    stepsComplete: rows.reduce((sum, row) => sum + row.completed, 0),
    stepsTotal: rows.reduce((sum, row) => sum + row.steps, 0),
  };
}

export type Portfolio = ReturnType<typeof buildPortfolio>;
