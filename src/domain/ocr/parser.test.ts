import { describe, expect, it } from "vitest";
import { parsePayslip } from "./parser";

describe("payslip parsing", () => {
  it("extracts labeled English fields and normalizes BDT, hours, and the month", () => {
    const data = parsePayslip([
      "Pay period: May 2026", "Basic salary: BDT 1,20,000.50", "Overtime hours: 7.25 hr",
      "Overtime rate: 160.00 BDT/hr", "Overtime pay: 1,160.00 BDT",
      "Housing allowance: 1,000", "Meal allowance: 800", "Total allowances: 1,800",
      "Advance deduction: 300", "Total deductions: 300", "Net pay: 122,660.50",
    ].join("\n"));
    expect(Object.fromEntries(Object.entries(data).map(([key, value]) => [key, value.value]))).toEqual({
      period: "2026-05", regular: "120000.5", overtimeHours: "7.25", overtimeRate: "160",
      recordedOvertime: "1160", allowances: "1800", deductions: "300", actual: "122660.5",
    });
  });

  it("preserves missing values even when gross pay or itemized lines are present", () => {
    const data = parsePayslip("Gross pay: 22000\nMeal allowance: 1000\nAdvance deduction: 500");
    for (const key of ["actual", "allowances", "deductions", "overtimeHours"] as const) {
      expect(data[key]).toEqual({ status: "missing", lines: [] });
    }
  });

  it("leaves conflicting numbers, numeric ranges, and invalid formatting unresolved", () => {
    const data = parsePayslip("Net pay: 16,000\nNet pay: 18,000\nOvertime hours: 10-12\nBasic salary: 1,00.50\nDeductions: -50");
    for (const key of ["actual", "overtimeHours", "regular", "deductions"] as const) {
      expect(data[key].status).toBe("ambiguous");
      expect(data[key].value).toBeUndefined();
    }
  });

  it("keeps explicit zero and flags a low-confidence candidate", () => {
    const data = parsePayslip("Basic salary: 1500\nDeductions: 0", [
      { text: "Basic salary: 1500", confidence: 58.5 }, { text: "Deductions: 0", confidence: 91 },
    ]);
    expect(data.regular).toMatchObject({ status: "low-confidence", confidence: 58.5, value: "1500" });
    expect(data.deductions).toMatchObject({ status: "found", confidence: 91, value: "0" });
  });
});
