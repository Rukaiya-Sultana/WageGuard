import { toScaled, type AuditInput } from "./validation";

export const categoryLabels = {
  compensation: "Net compensation",
  overtime: "Overtime",
  deductions: "Deductions",
  completeness: "Data completeness",
  recurrence: "Recurring shortfall",
} as const;

export type Finding = {
  title: string;
  category: keyof typeof categoryLabels;
  difference: number | null;
  explanation: string;
  evidence: { label: string; value: string | number; unit?: "BDT" }[];
  nextAction: string;
  certainty: "Based on supplied values" | "Incomplete inputs" | "Pattern across saved months";
};

const bdt = (label: string, value: number) => ({ label, value, unit: "BDT" as const });

export function identifyFindings(input: AuditInput, cents: { overtime: number; expected: number; difference: number }) {
  const findings: Finding[] = [];
  const zero = new Set(input.assumedZero ?? []);
  if (cents.difference !== 0) findings.push({
    title: cents.difference > 0 ? "Estimated net pay shortfall" : "Payment above estimated net pay",
    category: "compensation", difference: cents.difference / 100,
    explanation: "The expected net amount differs from the payment entered. The net comparison alone cannot identify the cause.",
    evidence: [bdt("Expected net pay", cents.expected / 100), bdt("Actual payment", input.actual)],
    nextAction: "Compare the estimate with the payslip and your payment record for the same month.",
    certainty: zero.size ? "Incomplete inputs" : "Based on supplied values",
  });

  const overtimeDifference = input.recordedOvertime === undefined ? 0 : cents.overtime - toScaled(input.recordedOvertime);
  if (input.recordedOvertime !== undefined && overtimeDifference !== 0 && !zero.has("overtimeHours")) findings.push({
    title: overtimeDifference > 0 ? "Potential overtime shortfall" : "Recorded overtime above estimate",
    category: "overtime", difference: overtimeDifference / 100,
    explanation: "The recorded overtime amount differs from the hours multiplied by the hourly rate you supplied.",
    evidence: [{ label: "Overtime hours", value: input.overtimeHours }, bdt("Hourly rate", input.overtimeRate), bdt("Estimated overtime", cents.overtime / 100), bdt("Recorded overtime", input.recordedOvertime)],
    nextAction: "Check hours against your timesheet and confirm the applicable rate and the overtime line on the payslip.",
    certainty: "Based on supplied values",
  });

  const deductionDifference = input.expectedDeductions === undefined ? 0 : toScaled(input.deductions) - toScaled(input.expectedDeductions);
  if (input.expectedDeductions !== undefined && deductionDifference !== 0 && !zero.has("deductions")) findings.push({
    title: deductionDifference > 0 ? "Recorded deductions exceed expectations" : "Recorded deductions below expectations",
    category: "deductions", difference: deductionDifference / 100,
    explanation: "Recorded deductions differ from your independently supplied expected deductions.",
    evidence: [bdt("Expected deductions", input.expectedDeductions), bdt("Recorded deductions", input.deductions)],
    nextAction: "Compare individual deduction lines with your records or ask for an itemized explanation.",
    certainty: "Based on supplied values",
  });

  const missing = [
    ...(zero.has("overtimeHours") ? ["Overtime hours (assumed zero)"] : []),
    ...(zero.has("allowances") ? ["Allowances (assumed zero)"] : []),
    ...(zero.has("deductions") ? ["Recorded deductions (assumed zero)"] : []),
    ...(input.recordedOvertime === undefined && cents.overtime > 0 ? ["Recorded overtime payment"] : []),
    ...(input.expectedDeductions === undefined && input.deductions > 0 ? ["Independently expected deductions"] : []),
  ];
  if (missing.length) findings.push({
    title: "Some inputs were unavailable",
    category: "completeness", difference: null,
    explanation: zero.size ? "Blank manual inputs were treated as zero and can change the estimate. Missing comparison values limit which differences can be assessed."
      : "Missing comparison values limit which line-item differences can be assessed.",
    evidence: missing.map(label => ({ label, value: "Missing" })),
    nextAction: "Check the source records and supply confirmed values, including zero where it applies.",
    certainty: "Incomplete inputs",
  });
  return findings;
}
