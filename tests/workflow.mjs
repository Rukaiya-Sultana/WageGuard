import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";

const baseURL = process.env.WAGEGUARD_TEST_URL ?? "http://localhost:3000";
const channel = process.env.WAGEGUARD_BROWSER_CHANNEL ?? "chrome";

test("worker can calculate, save, review, export and reset an audit", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });

  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
    const main = page.getByRole("main");
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Know what your/);
    await page.getByRole("tab", { name: "Breakdown" }).click();
    await expect(page.getByRole("tabpanel")).toContainText("Regular compensation");
    await page.getByRole("link", { name: "Start a wage audit" }).click();
    await page.getByRole("button", { name: "Calculate compensation" }).click();
    await expect(page.getByText("Choose a valid pay month.")).toBeVisible();
    await page.getByLabel("Pay month").fill("2026-06");
    await page.getByLabel("Regular compensation").fill("15000");
    await page.getByLabel("Actual payment").fill("17000");
    await page.getByLabel("Overtime hours").fill("12.5");
    await page.getByLabel("Overtime rate").fill("150");
    await page.getByLabel("Allowances").fill("1200");
    await page.getByLabel("Deductions").fill("350");
    await page.getByRole("button", { name: "Calculate compensation" }).click();
    await expect(main.getByText("Potential underpayment")).toBeVisible();
    await expect(main.getByText("৳725", { exact: true })).toBeVisible();
    await expect(main.getByText("৳17,725", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Save audit" }).click();
    await expect(page.getByText("Audit saved in this browser.")).toBeVisible();
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await expect(page.getByText("Synthetic data", { exact: true })).toBeVisible();
    await expect(main.locator(".metric").filter({ hasText: "Expected net pay" })).toContainText("৳17,725");
    await page.getByRole("link", { name: "View history" }).click();
    await page.reload();
    await page.getByRole("button", { name: "View audit" }).click();
    await expect(page.getByRole("dialog")).toContainText("৳725");
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Reports", exact: true }).click();
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/^wageguard-2026-06-.*\.pdf$/);
    const bytes = await readFile(await download.path());
    expect(bytes.subarray(0, 4).toString()).toBe("%PDF");
    await page.getByRole("link", { name: "Audit history" }).click();
    await page.getByRole("button", { name: "Reset audit data" }).click();
    await page.getByRole("button", { name: "Clear audit history" }).click();
    await expect(page.getByText("No saved audits yet")).toBeVisible();
    await page.reload();
    await expect(page.getByText("No saved audits yet")).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await browser.close();
  }
});

test("all seven routes fit a mobile viewport", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 812 }, isMobile: true });
    for (const route of ["/", "/dashboard", "/audit", "/history", "/reports", "/rights", "/docs"]) {
      const response = await page.goto(route);
      expect(response.status(), route).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(hasOverflow, route).toBe(false);
    }
  } finally {
    await browser.close();
  }
});
