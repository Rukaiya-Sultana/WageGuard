import { expect, it } from "vitest";
import { buildPortfolio } from "./portfolio";
import type { AuditRecord } from "./record";

const sample = (period: string, actual: number, updated: number, synthetic = false): AuditRecord => ({
  id: String(updated),
  createdAt: `2026-08-0${updated}T00:00:00.000Z`,
  input: { period, regular: 1000.01, overtimeHours: 0, overtimeRate: 0, allowances: 0, deductions: 0, actual, source: synthetic ? "synthetic" : "manual" },
  completedActions: ["preserve"],
});

it("deduplicates selected periods, rounds in poisha and isolates synthetic data", () => {
  const records = [
    sample("2026-06", 10, 1), sample("2026-06", 900.02, 2),
    sample("2026-07", 1050.01, 3), sample("2026-05", 500, 4, true),
  ];
  expect(buildPortfolio(records, "personal")).toMatchObject({
    totalExpected: 2000.02, totalActual: 1950.03, totalShortfall: 99.99, netDifference: 49.99,
    stepsComplete: 2, stepsTotal: 5, recurringCategories: [{ category: "compensation" }],
  });
  expect(buildPortfolio(records, "synthetic").rows.map(row => row.period)).toEqual(["2026-05"]);
});
