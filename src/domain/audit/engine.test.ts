import { describe, expect, it } from "vitest";
import { calculateAudit } from "./engine";
import { auditInputSchema, type AuditInput } from "./validation";

const sample: AuditInput = {
  period: "2026-06", regular: 15000, overtimeHours: 12.5, overtimeRate: 150,
  allowances: 1200, deductions: 350, actual: 17725,
};

describe("calculateAudit", () => {
  it("calculates gross and net compensation for a matching payment", () => {
    expect(calculateAudit(sample)).toMatchObject({
      overtime: 1875, gross: 18075, expected: 17725, difference: 0, status: "matched",
    });
  });
  it("flags potential underpayment with a positive difference", () => {
    expect(calculateAudit({ ...sample, actual: 17000 })).toMatchObject({ difference: 725, status: "underpaid" });
  });
  it("distinguishes positive payment variance from a shortfall", () => {
    expect(calculateAudit({ ...sample, actual: 18000 })).toMatchObject({ difference: -275, status: "overpaid" });
  });
  it("rounds half a poisha up before comparing pay", () => {
    expect(calculateAudit({ ...sample, regular: 0, overtimeHours: 0.5, overtimeRate: 0.01, allowances: 0, deductions: 0, actual: 0 })).toMatchObject({ overtime: 0.01, difference: 0.01, status: "underpaid" });
  });
  it("allows a zero net estimate when deductions exactly equal gross", () => {
    expect(calculateAudit({ ...sample, deductions: 18075, actual: 0 })).toMatchObject({ expected: 0, status: "matched" });
  });
  it("supports the maximum configured hours and rate without losing poisha", () => {
    expect(calculateAudit({ ...sample, regular: 0.01, overtimeHours: 744, overtimeRate: 100_000_000, allowances: 0, deductions: 0, actual: 0 }).expected).toBe(74_400_000_000.01);
  });
  it("preserves exact cents through addition and subtraction", () => {
    expect(calculateAudit({ ...sample, regular: 0.1, allowances: 0.2, deductions: 0.02, actual: 0.28, overtimeHours: 0, overtimeRate: 0 }).status).toBe("matched");
  });
  it("rejects invalid inputs when invoked outside the UI", () => {
    expect(() => calculateAudit({ ...sample, actual: -1 })).toThrow();
  });
});

describe("audit input validation", () => {
  it.each([
    { period: "2026-13" }, { regular: -1 }, { actual: Infinity }, { allowances: NaN },
    { overtimeHours: 744.01 }, { overtimeRate: 0 }, { actual: 1.001 },
    { deductions: 18075.01 }, { regular: 100_000_000.01 },
  ])("rejects %j", (override) => {
    expect(auditInputSchema.safeParse({ ...sample, ...override }).success).toBe(false);
  });
  it("accepts no overtime and all zero amounts", () => {
    expect(auditInputSchema.safeParse({ ...sample, regular: 0, overtimeHours: 0, overtimeRate: 0, allowances: 0, deductions: 0, actual: 0 }).success).toBe(true);
  });
});
