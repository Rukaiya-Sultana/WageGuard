import { calculateAudit } from "../domain/audit/engine";

export const syntheticAudits = [
  ["2026-01", 17000, 17000],
  ["2026-02", 18750, 17800],
  ["2026-03", 18200, 18200],
  ["2026-04", 19600, 18800],
  ["2026-05", 19000, 19000],
  ["2026-06", 21250, 19400],
].map(([period, regular, actual]) => calculateAudit({
  period: String(period), regular: Number(regular), actual: Number(actual),
  overtimeHours: 0, overtimeRate: 0, allowances: 0, deductions: 0,
}));

export const previewAudit = syntheticAudits[5];
