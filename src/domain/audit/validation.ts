import { z } from "zod";

const money = z.number().min(0, "Enter zero or a positive amount.")
  .max(100_000_000, "Enter at most BDT 100,000,000.")
  .multipleOf(0.01, "Use at most two decimal places.");

export const auditInputSchema = z.object({
  period: z.string().regex(/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/, "Choose a valid pay month."),
  regular: money,
  overtimeHours: z.number().min(0, "Enter zero or a positive amount.").max(744, "Enter at most 744 hours.").multipleOf(0.01, "Use at most two decimal places."),
  overtimeRate: money,
  allowances: money,
  deductions: money,
  actual: money,
  expectedDeductions: money.optional(),
  recordedOvertime: money.optional(),
  assumedZero: z.array(z.enum(["overtimeHours", "allowances", "deductions"])).optional(),
  source: z.enum(["manual", "reviewed-scan", "synthetic"]).optional(),
}).superRefine((input, context) => {
  if (input.overtimeHours > 0 && input.overtimeRate === 0) {
    context.addIssue({ code: "custom", path: ["overtimeRate"], message: "Enter your hourly overtime rate." });
  }
  if (toScaled(input.expectedDeductions ?? input.deductions) > grossPoisha(input)) {
    context.addIssue({ code: "custom", path: [input.expectedDeductions === undefined ? "deductions" : "expectedDeductions"], message: "Deductions used in the estimate cannot exceed estimated gross pay." });
  }
});

export type AuditInput = z.infer<typeof auditInputSchema>;

export function toScaled(value: number) {
  return Math.round(value * 100);
}

export function overtimePoisha(input: Pick<AuditInput, "overtimeHours" | "overtimeRate">) {
  return Math.round(toScaled(input.overtimeHours) * toScaled(input.overtimeRate) / 100);
}

export function grossPoisha(input: AuditInput) {
  return toScaled(input.regular) + overtimePoisha(input) + toScaled(input.allowances);
}
