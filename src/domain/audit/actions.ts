import type { AuditResult } from "./engine";

export const actionIds = ["missing", "overtime", "deductions", "payment", "preserve", "assistance"] as const;
export type ActionId = typeof actionIds[number];

const actions = {
  missing: { title: "Fill in missing pay details", description: "Check the missing values in the findings against your pay statement or written pay terms. Enter an explicit zero only when it applies." },
  overtime: { title: "Check your overtime hours and pay", description: "Compare your timesheet with the employer’s attendance record and verify the overtime rate and amount for this pay period." },
  deductions: { title: "Ask for a breakdown of deductions", description: "If it is safe to do so, ask which amounts were deducted and why. Compare the written response with your records." },
  payment: { title: "Reconcile the payment you received", description: "Compare the pay month and amount with your bank, mobile wallet, or cash receipt. Check whether a payment was split across dates." },
  preserve: { title: "Keep copies of your pay records", description: "Keep the original pay statement, timesheet, pay terms, and proof of payment together somewhere you can access safely." },
  assistance: { title: "Seek help if the difference remains", description: "If the records still do not explain the shortfall, consult a qualified adviser or check the official assistance options in the rights centre." },
} satisfies Record<ActionId, { title: string; description: string }>;

export function buildActionPlan(audit: Pick<AuditResult, "findings" | "status">) {
  const categories = new Set(audit.findings.map(item => item.category));
  const enabled: Record<ActionId, boolean> = {
    missing: categories.has("completeness"),
    overtime: categories.has("overtime"),
    deductions: categories.has("deductions"),
    payment: categories.has("compensation"),
    preserve: true,
    assistance: audit.status === "underpaid",
  };
  return actionIds.filter(id => enabled[id]).map(id => ({ id, ...actions[id] }));
}
