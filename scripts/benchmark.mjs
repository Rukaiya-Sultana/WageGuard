import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import { chromium, expect } from "@playwright/test";

const baseURL = process.env.WAGEGUARD_TEST_URL ?? "http://localhost:3000";
const channel = process.env.WAGEGUARD_BROWSER_CHANNEL ?? "chrome";
// Independent expected values for the three original synthetic documents.
const fixtures = [
  { title: "Correct compensation", values: ["2026-04", "15000", "10", "150", "1500", "1000", "500", "17000"], expected: "৳17,000", actual: "৳17,000", difference: "৳0" },
  { title: "Potential overtime underpayment", values: ["2026-05", "15000", "12", "150", "1200", "1000", "500", "16700"], expected: "৳17,300", actual: "৳16,700", difference: "৳600" },
  { title: "Multiple allowances and deductions", values: ["2026-06", "18000", "8", "200", "1600", "2400", "900", "21100"], expected: "৳21,100", actual: "৳21,100", difference: "৳0" },
];
const fields = ["period", "regular", "overtimeHours", "overtimeRate", "recordedOvertime", "allowances", "deductions", "actual"];
const times = [];
let fieldsCorrect = 0;
let passed = 0;
let completed = 0;
const failures = [];
const browser = await chromium.launch({ channel });
try {
  for (const fixture of fixtures) {
    const context = await browser.newContext({ baseURL, locale: "en-US", serviceWorkers: "block" });
    const outbound = [];
    await context.route("**/*", route => {
      if (new URL(route.request().url()).origin === new URL(baseURL).origin) return route.continue();
      outbound.push(route.request().url());
      return route.abort();
    });
    try {
      const page = await context.newPage();
      const main = page.getByRole("main");
      await page.goto("/audit");
      await main.getByRole("button", { name: "Scan a payslip" }).click();
      const samplePromise = page.waitForEvent("download");
      await main.getByRole("button", { name: `Download sample: ${fixture.title}` }).click();
      const sample = await samplePromise;
      await main.getByLabel("Choose payslip file").setInputFiles({
        name: sample.suggestedFilename(), mimeType: "image/png", buffer: await readFile(await sample.path()),
      });
      await expect(main.getByAltText("Selected payslip preview")).toBeVisible();
      const started = performance.now();
      await main.getByRole("button", { name: "Extract text" }).click();
      await expect(main.getByRole("heading", { name: "Review extracted values" })).toBeVisible({ timeout: 90000 });
      times.push(Math.round(performance.now() - started));
      for (const [index, key] of fields.entries()) {
        const input = main.locator(`#review-${key}`);
        if (await input.inputValue() === fixture.values[index]) fieldsCorrect += 1;
        else {
          failures.push(`${fixture.title}: OCR mismatch for ${key}`);
          await input.fill(fixture.values[index]);
        }
      }
      await main.getByLabel("I reviewed the extracted values", { exact: false }).check();
      await main.getByRole("button", { name: "Use reviewed values" }).click();
      await main.getByRole("button", { name: "Calculate compensation" }).click();
      const result = (await main.locator(".breakdown:visible dd").allTextContents()).slice(-2);
      const discrepancy = await main.locator(".result-banner:visible strong").textContent();
      if (result[0] === fixture.expected && result[1] === fixture.actual && discrepancy === fixture.difference) passed += 1;
      else failures.push(`${fixture.title}: calculation mismatch`);
      await main.getByRole("button", { name: "Save audit" }).click();
      await main.getByRole("link", { name: "View reports" }).click();
      const pdfPromise = page.waitForEvent("download");
      await main.getByRole("button", { name: "Download PDF" }).click();
      const pdf = await readFile(await (await pdfPromise).path());
      if (pdf.subarray(0, 4).toString() !== "%PDF") throw new Error("Invalid PDF download");
      if (outbound.length) throw new Error("Application attempted a third-party request");
      completed += 1;
    } catch (error) {
      failures.push(`${fixture.title}: ${error.message}`);
    } finally {
      await context.close();
    }
  }
  times.sort((a, b) => a - b);
  const middle = Math.floor(times.length / 2);
  const medianMs = times.length % 2 ? times[middle] : Math.round((times[middle - 1] + times[middle]) / 2);
  console.log(JSON.stringify({
    environment: { browser: `${channel} ${browser.version()}`, platform: process.platform, node: process.version },
    audit: { passed, total: fixtures.length },
    ocr: { fieldsCorrect, fieldsTotal: fields.length * fixtures.length, runs: times.length, medianMs, minMs: times[0], maxMs: times.at(-1), samplesMs: times },
    workflow: { completed, total: fixtures.length },
    failures,
  }, null, 2));
  if (failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
