import { auditInputSchema, grossPoisha, overtimePoisha, toScaled, type AuditInput } from "./validation";
import { identifyFindings } from "./findings";

export const statusLabels = {
  matched: "Pay matches",
  underpaid: "Potential underpayment",
  overpaid: "Payment above estimate",
} as const;

export const estimateNotice = "This estimate uses the figures and overtime rate you entered. A difference alone does not establish a legal violation.";

export function calculateAudit(raw: AuditInput) {
  const input = auditInputSchema.parse(raw);
  const overtime = overtimePoisha(input);
  const gross = grossPoisha(input);
  const deductionsUsed = input.expectedDeductions ?? input.deductions;
  const expected = gross - toScaled(deductionsUsed);
  const difference = expected - toScaled(input.actual);
  const status = difference > 0 ? "underpaid" : difference < 0 ? "overpaid" : "matched";

  return {
    input,
    overtime: overtime / 100,
    gross: gross / 100,
    deductionsUsed,
    expected: expected / 100,
    difference: difference / 100,
    percentage: expected === 0 ? null : Math.round(difference / expected * 10_000) / 100,
    status,
    findings: identifyFindings(input, { overtime, expected, difference }),
  } as const;
}

export type AuditResult = ReturnType<typeof calculateAudit>;
