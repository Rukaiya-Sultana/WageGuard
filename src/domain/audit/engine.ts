import { auditInputSchema, grossPoisha, overtimePoisha, toScaled, type AuditInput } from "./validation";

export const statusLabels = {
  matched: "Pay matches",
  underpaid: "Potential underpayment",
  overpaid: "Payment above estimate",
} as const;

export const estimateNotice = "This estimate uses the figures and overtime rate you entered. A difference alone does not establish a legal violation.";

export function calculateAudit(raw: AuditInput) {
  const input = auditInputSchema.parse(raw);
  const expected = grossPoisha(input) - toScaled(input.deductions);
  const difference = expected - toScaled(input.actual);
  const status = difference > 0 ? "underpaid" : difference < 0 ? "overpaid" : "matched";

  return {
    input,
    overtime: overtimePoisha(input) / 100,
    gross: grossPoisha(input) / 100,
    expected: expected / 100,
    difference: difference / 100,
    status,
  } as const;
}

export type AuditResult = ReturnType<typeof calculateAudit>;
