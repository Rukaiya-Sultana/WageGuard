import { describe, expect, it } from "vitest";
import { buildActionPlan } from "./actions";
import { calculateAudit } from "./engine";
import { summarizeHistory } from "./history";
import { asciiDigits } from "../../lib/format";

const input = {
  period: "2026-06", regular: 15000, overtimeHours: 10, overtimeRate: 100,
  allowances: 0, deductions: 0, actual: 16000,
};

describe("worker action plans", () => {
  it("keeps a matching audit’s checklist focused on preserving records", () => {
    expect(buildActionPlan(calculateAudit(input)).map(item => item.id)).toEqual(["missing", "preserve"]);
    expect(buildActionPlan(calculateAudit({ ...input, recordedOvertime: 1000 })).map(item => item.id)).toEqual(["preserve"]);
  });

  it("does not infer an overtime or deduction action from net shortfall alone", () => {
    expect(buildActionPlan(calculateAudit({ ...input, actual: 15500, recordedOvertime: 1000 })).map(item => item.id))
      .toEqual(["payment", "preserve", "assistance"]);
  });

  it("includes the specific follow-ups supported by independently supplied comparisons", () => {
    expect(buildActionPlan(calculateAudit({
      ...input, recordedOvertime: 700, deductions: 200, expectedDeductions: 50, actual: 15500,
    })).map(item => item.id)).toEqual(["overtime", "deductions", "payment", "preserve", "assistance"]);
  });
});

describe("impact and localization boundaries", () => {
  it("counts personal saves but uses one latest personal calculation per month in financial totals", () => {
    const record = (id: string, createdAt: string, actual: number, source?: "manual" | "synthetic") => ({
      id, createdAt, input: { ...input, actual, source },
    });
    const impact = summarizeHistory([
      record("1", "2026-07-01T00:00:00.000Z", 15000),
      record("2", "2026-07-02T00:00:00.000Z", 15900, "manual"),
      record("3", "2026-07-03T00:00:00.000Z", 10000, "synthetic"),
    ]);
    expect(impact).toMatchObject({ completedCount: 2, totalExpected: 16000, totalActual: 15900, totalShortfall: 100 });
  });

  it("normalizes Bangla and mixed digits without rounding or stripping invalid characters", () => {
    expect(asciiDigits("১2৩.৪৫")).toBe("123.45");
    expect(asciiDigits("-৭a")).toBe("-7a");
  });
});
