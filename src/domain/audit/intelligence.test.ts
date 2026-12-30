import { describe, expect, it } from "vitest";
import { calculateAudit } from "./engine";
import { summarizeHistory } from "./history";
import { auditRecordSchema, type AuditRecord } from "./record";
import type { AuditInput } from "./validation";

const input: AuditInput = {
  period: "2026-05", regular: 15000, overtimeHours: 12, overtimeRate: 150,
  allowances: 1000, deductions: 500, actual: 16700,
};

describe("discrepancy intelligence", () => {
  it("does not infer overtime or deduction causes from a net difference", () => {
    const result = calculateAudit(input);
    expect(result.difference).toBe(600);
    expect(result.percentage).toBe(3.47);
    expect(result.findings.map(item => item.category)).toEqual(["compensation", "completeness"]);
  });

  it("compares recorded overtime and separately expected deductions without double-counting", () => {
    const result = calculateAudit({ ...input, recordedOvertime: 1200, expectedDeductions: 450 });
    expect(result.expected).toBe(17350);
    expect(result.difference).toBe(650);
    expect(result.findings.map(({ category, difference }) => [category, difference])).toEqual([
      ["compensation", 650], ["overtime", 600], ["deductions", 50],
    ]);
  });

  it("suppresses category claims when inputs were assumed zero", () => {
    const result = calculateAudit({ ...input, overtimeHours: 0, recordedOvertime: 60, expectedDeductions: 0, assumedZero: ["overtimeHours", "deductions"] });
    expect(result.findings.map(item => item.category)).toEqual(["compensation", "completeness"]);
    expect(result.findings[0].certainty).toBe("Incomplete inputs");
  });

  it("keeps the sign when recorded deductions are below expectations", () => {
    const result = calculateAudit({ ...input, expectedDeductions: 600 });
    expect(result.findings.find(item => item.category === "deductions")).toMatchObject({
      title: "Recorded deductions below expectations",
      difference: -100,
    });
  });

  it("rounds the overtime comparison to a poisha and handles zero expected pay", () => {
    const result = calculateAudit({ ...input, regular: 0, overtimeHours: 0.5, overtimeRate: 0.01, allowances: 0, deductions: 0.01, actual: 0.03, recordedOvertime: 0 });
    expect(result.percentage).toBeNull();
    expect(result.findings.find(item => item.category === "overtime")?.difference).toBe(0.01);
  });
});

describe("historical aggregation", () => {
  const record = (values: Partial<AuditInput>, createdAt = "2026-07-01T00:00:00.000Z"): AuditRecord => ({
    id: "e007c9c0-04b2-42e4-84a7-40ab223244b8", createdAt, input: { ...input, ...values },
  });

  it("deduplicates months, ignores synthetic data, and finds repeated categories", () => {
    const summary = summarizeHistory([
      record({ recordedOvertime: 1200 }), record({ actual: 1 }, "2026-06-01T00:00:00.000Z"),
      record({ period: "2026-06", actual: 17000, recordedOvertime: 1500 }),
      record({ period: "2026-04", actual: 0, source: "synthetic" }),
      record({ period: "2026-02", actual: 18000 }),
    ]);
    expect(summary.monthly.map(item => item.input.period)).toEqual(["2026-02", "2026-05", "2026-06"]);
    expect(summary.totalShortfall).toBe(900);
    expect(summary.recurringCategories.map(item => item.category)).toEqual(["compensation", "overtime"]);
    expect(summary.recurringFinding?.difference).toBe(900);
  });

  it("does not treat two saves of the same month as a recurring shortfall", () => {
    const summary = summarizeHistory([record({}), record({}, "2026-08-01T00:00:00.000Z")]);
    expect(summary.recurringFinding).toBeUndefined();
    expect(summary.totalShortfall).toBe(600);
  });

  it("loads Phase 1 records without a source or added comparison fields", () => {
    const legacy = record({});
    expect(auditRecordSchema.parse(legacy)).toEqual(legacy);
  });
});
