import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { chromium, expect } from "@playwright/test";

const baseURL = process.env.WAGEGUARD_TEST_URL ?? "http://localhost:3000";
const channel = process.env.WAGEGUARD_BROWSER_CHANNEL ?? "chrome";

test("sign-in is visible on desktop and mobile while guest auditing remains open", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL });
    for (const width of [1440, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      const signIn = page.getByRole("banner").getByRole("link", { name: "Sign in", exact: true });
      await expect(signIn).toBeVisible();
      await signIn.click();
      await expect(page).toHaveURL(/\/login$/);
      await page.getByRole("link", { name: "Continue as guest" }).click();
      await expect(page).toHaveURL(/\/audit$/);
      await expect(page.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();
      await expect(page.getByRole("button", { name: "Calculate compensation" })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  } finally { await browser.close(); }
});

test("judge authentication opens the dashboard account and signs out", {
  timeout: 60000,
  skip: !process.env.WAGEGUARD_JUDGE_EMAIL || !process.env.WAGEGUARD_JUDGE_PASSWORD ? "Judge credentials not configured" : false,
}, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL });
    const headers = { Origin: new URL(baseURL).origin };
    const signIn = await page.request.post("/api/auth", {
      headers, data: { kind: "login", email: process.env.WAGEGUARD_JUDGE_EMAIL, password: process.env.WAGEGUARD_JUDGE_PASSWORD },
    });
    expect(signIn.status()).toBe(200);
    expect((await signIn.json()).ok).toBe(true);
    await page.goto("/account");
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
    const audits = await page.request.get("/api/audits");
    expect(audits.status()).toBe(200);
    expect((await audits.json()).state).toBe("account");
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("link", { name: "Continue as guest" })).toBeVisible();
  } finally { await browser.close(); }
});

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
    await page.getByRole("textbox", { name: "Deductions", exact: true }).fill("350");
    await page.getByRole("button", { name: "Calculate compensation" }).click();
    await expect(main.getByText("Potential underpayment")).toBeVisible();
    await expect(main.locator(".result-banner")).toContainText("৳725");
    await expect(main.locator(".breakdown")).toContainText("৳17,725");
    await page.getByRole("button", { name: "Save audit" }).click();
    await expect(page.getByText("Audit saved in this browser.")).toBeVisible();
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await expect(page.getByText("Synthetic data", { exact: true })).toBeVisible();
    await expect(main.locator(".metric").filter({ hasText: "Expected net pay" })).toContainText("৳17,725");
    await page.getByRole("link", { name: "View history" }).click();
    await expect(page).toHaveURL(/\/history$/);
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
    await expect(page).toHaveURL(/\/history$/);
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

test("all seven production routes fit desktop and narrow mobile viewports", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL });
    for (const viewport of [{ width: 1440, height: 900 }, { width: 320, height: 720 }]) {
      await page.setViewportSize(viewport);
      for (const route of ["/", "/dashboard", "/audit", "/history", "/reports", "/rights", "/docs"]) {
        const response = await page.goto(route);
        expect(response.status(), route).toBe(200);
        expect(response.headers()["content-security-policy"], route).toContain("frame-ancestors 'none'");
        expect(response.headers()["referrer-policy"], route).toBe("no-referrer");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        const hasOverflow = await page.evaluate(async () => {
          await document.fonts.ready;
          return document.documentElement.scrollWidth > window.innerWidth;
        });
        expect(hasOverflow, `${route} at ${viewport.width}px`).toBe(false);
      }
    }
    await page.goto("/audit");
    await page.getByRole("button", { name: "Scan a payslip" }).click();
    await expect(page.getByRole("heading", { name: "Try a sample payslip" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    for (const asset of ["worker.min.js", "tesseract-core-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-relaxedsimd-lstm.wasm.js", "eng.traineddata.gz"]) {
      const response = await page.request.head(`/ocr-runtime/${asset}`);
      expect(response.status(), asset).toBe(200);
      expect(response.headers()["x-content-type-options"], asset).toBe("nosniff");
      expect(Number(response.headers()["content-length"]), asset).toBeGreaterThan(1000);
    }
    // Personal-mode fixture in this ephemeral test profile exercises the live history table.
    await page.evaluate(() => localStorage.setItem("wageguard.audits.v1", JSON.stringify([{
      id: "324ac151-74d7-49ab-9363-ee099298dbdb",
      createdAt: "2026-08-01T00:00:00.000Z",
      input: { period: "2026-06", regular: 100000000, actual: 100000000, overtimeHours: 744, overtimeRate: 100000000, allowances: 100000000, deductions: 0, source: "manual" },
    }])));
    await page.goto("/history");
    await page.getByText("View chart values", { exact: true }).click();
    const table = page.getByRole("region", { name: "Chart data table" });
    await expect(table).toBeVisible();
    expect(await table.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
    await table.focus();
    await expect(table).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  } finally {
    await browser.close();
  }
});

test("downloaded synthetic payslips run through real local OCR and a reviewed audit", { timeout: 90000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 } });
    const external = [];
    await page.route("**/*", route => {
      if (new URL(route.request().url()).origin === new URL(baseURL).origin) return route.continue();
      external.push(route.request().url());
      return route.abort();
    });
    const main = page.getByRole("main");
    await page.goto("/audit");
    await main.getByRole("button", { name: "Scan a payslip" }).click();
    const fileInput = main.getByLabel("Choose payslip file");
    await fileInput.setInputFiles({ name: "invalid.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF") });
    await expect(main.getByRole("alert")).toContainText("Choose a PNG");

    for (const [sample, net, total] of [
      ["Correct compensation", "17000", "1000"],
      ["Multiple allowances and deductions", "21100", "2400"],
      ["Potential overtime underpayment", "16700", "1000"],
    ]) {
      const promise = page.waitForEvent("download");
      await main.getByRole("button", { name: `Download sample: ${sample}` }).click();
      const file = await promise;
      const buffer = await readFile(await file.path());
      await fileInput.setInputFiles({ name: file.suggestedFilename(), mimeType: "image/png", buffer });
      await expect(main.getByAltText("Selected payslip preview")).toBeVisible();
      await main.getByRole("button", { name: "Extract text" }).click();
      await expect(main.getByRole("heading", { name: "Review extracted values" })).toBeVisible({ timeout: 30000 });
      await expect(main.getByLabel("Net pay shown")).toHaveValue(net);
      await expect(main.getByLabel("Total allowances")).toHaveValue(total);
      if (net !== "16700") {
        await main.getByLabel("I reviewed the extracted values", { exact: false }).check();
        await main.getByRole("button", { name: "Use reviewed values" }).click();
        await main.getByRole("button", { name: "Calculate compensation" }).click();
        await expect(main.locator(".result-banner:visible")).toContainText("Pay matches");
        if (net === "21100") {
          await main.locator("#scanned-expectedDeductions").fill("700");
          await main.getByRole("button", { name: "Calculate compensation" }).click();
          await expect(main.getByText("Recorded deductions exceed expectations", { exact: true })).toBeVisible();
          await expect(main.locator(".result-banner:visible")).toContainText("৳200");
        }
        await main.getByRole("button", { name: "Scan another payslip" }).click();
      }
    }
    await expect(main.getByRole("textbox", { name: "Recorded overtime pay", exact: true })).toHaveValue("1200");
    await main.getByLabel("I reviewed the extracted values", { exact: false }).check();
    await main.getByRole("button", { name: "Use reviewed values" }).click();
    await expect(main.locator("#scanned-actual")).toHaveValue("16700");
    await main.getByRole("button", { name: "Calculate compensation" }).click();
    await expect(main.getByText("Potential overtime shortfall", { exact: true })).toBeVisible();
    await main.getByRole("button", { name: "Save audit" }).click();
    await main.getByRole("link", { name: "View reports" }).click();
    const reportPromise = page.waitForEvent("download");
    await main.getByRole("button", { name: "Download PDF" }).click();
    const report = await reportPromise;
    const reportContent = await readFile(await report.path());
    expect(reportContent.toString()).toContain("Potential overtime shortfall");
    expect(reportContent.toString()).toContain("Synthetic demonstration figures");
    if (process.env.WAGEGUARD_TEST_REPORT_PATH) await report.saveAs(process.env.WAGEGUARD_TEST_REPORT_PATH);
    await page.getByRole("link", { name: "Audit history" }).click();
    await expect(main.getByText("No personal pay trend yet")).toBeVisible();
    await main.locator(".history-filters").getByLabel("Data source").selectOption("personal");
    await expect(main.getByText("No saved audits match these filters.")).toBeVisible();
    await main.locator(".history-filters").getByLabel("Data source").selectOption("synthetic");
    await main.getByLabel("Finding category").selectOption("overtime");
    await expect(main.getByRole("button", { name: "View audit" })).toHaveCount(1);
    expect(external).toEqual([]);
  } finally {
    await browser.close();
  }
});

test("Bangla navigation persists, rights are searchable and Bangla digits work", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 375, height: 812 }, isMobile: true });
    const main = page.getByRole("main");
    await page.goto("/");
    await page.getByLabel("Language / ভাষা").selectOption("bn");
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    const routes = [
      ["/", "প্রাপ্য মজুরি জানুন"], ["/dashboard", "মজুরির সারাংশ"], ["/audit", "নতুন মজুরি যাচাই"],
      ["/history", "যাচাইয়ের ইতিহাস"], ["/reports", "মজুরি যাচাইয়ের প্রতিবেদন"],
      ["/rights", "শ্রমিক অধিকার কেন্দ্র"], ["/docs", "মজুরি যাচাইয়ের পদ্ধতি"],
    ];
    for (const [route, heading] of routes) {
      await page.goto(route);
      await expect(main.getByRole("heading", { level: 1 })).toContainText(heading);
      await expect(page.locator("html")).toHaveAttribute("lang", "bn");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
    }
    await page.goto("/rights");
    await main.getByRole("searchbox", { name: "শ্রমিক অধিকার খুঁজুন" }).fill("পিস রেট");
    await expect(main.getByRole("heading", { level: 2 })).toHaveCount(1);
    await expect(main.getByRole("link", { name: "বাংলাদেশ শ্রম আইন, ধারা ১০৮" })).toHaveAttribute("href", /bdlaws\.minlaw\.gov\.bd/);
    await page.goto("/audit");
    await main.getByRole("button", { name: "মজুরি হিসাব করুন" }).click();
    await expect(main.getByRole("alert")).toContainText("চিহ্নিত");
    await main.locator("#period").fill("2026-06");
    await main.locator("#regular").fill("১৫০০০");
    await main.locator("#actual").fill("১৪০০০");
    await main.getByRole("button", { name: "মজুরি হিসাব করুন" }).click();
    await expect(main.locator(".result-banner")).toContainText("৳১,০০০");
    await main.getByRole("button", { name: "বেতন স্লিপ স্ক্যান করুন" }).click();
    await expect(main.getByText(/শুধু ইংরেজি লেখা/)).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/dashboard");
    await expect(main.getByRole("heading", { name: "এই ব্রাউজারে যাচাইয়ের ফল" })).toBeVisible();
  } finally {
    await browser.close();
  }
});

test("action plan progress persists and deleting an audit refreshes impact totals", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL });
    const main = page.getByRole("main");
    await page.goto("/audit");
    await main.locator("#period").fill("2026-08");
    await main.locator("#regular").fill("1000");
    await main.locator("#actual").fill("800");
    await main.getByRole("button", { name: "Calculate compensation" }).click();
    await expect(main.getByText("Reconcile the payment you received")).toBeVisible();
    await main.getByRole("checkbox", { name: /Keep copies of your pay records/ }).check();
    await main.getByRole("button", { name: "Save audit" }).click();
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await expect(main.locator(".impact")).toContainText("৳200");
    await page.getByRole("link", { name: "Audit history", exact: true }).click();
    await expect(page).toHaveURL(/\/history$/);
    await page.reload();
    await main.getByRole("button", { name: "View audit" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("checkbox", { name: /Keep copies of your pay records/ })).toBeChecked();
    await dialog.getByRole("checkbox", { name: /Reconcile the payment you received/ }).check();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await main.getByRole("button", { name: "View audit" }).click();
    await expect(dialog.getByRole("checkbox", { name: /Reconcile the payment you received/ })).toBeChecked();
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
    await expect(dialog).toBeHidden();
    await main.getByRole("button", { name: "Delete audit" }).click();
    await dialog.getByRole("button", { name: "Delete audit" }).click();
    await expect(main.getByText("No saved audits yet")).toBeVisible();
    await page.getByLabel("Language / ভাষা").selectOption("bn");
    await main.getByRole("button", { name: "যাচাইয়ের সব তথ্য মুছুন" }).click();
    await dialog.getByRole("button", { name: "যাচাইয়ের ইতিহাস মুছুন" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(await page.evaluate(() => localStorage.getItem("wageguard.language"))).toBeNull();
    await page.getByRole("link", { name: "Overview", exact: true }).click();
    await expect(main.locator(".impact")).toContainText("Save an audit using your own pay details");
  } finally {
    await browser.close();
  }
});

test("corrupt or blocked browser storage leaves manual calculation usable", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL });
    await page.goto("/history");
    await page.evaluate(() => localStorage.setItem("wageguard.audits.v1", "{broken-json"));
    await page.reload();
    await expect(page.getByText(/Browser audit storage could not be read/)).toBeVisible();
    await page.getByRole("button", { name: "Reset audit data" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Clear audit history" }).click();
    await expect(page.getByText("No saved audits yet")).toBeVisible();
    await page.addInitScript(() => {
      const original = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key) {
        if (key === "wageguard.audits.v1") throw new DOMException("Storage blocked", "SecurityError");
        return original.call(this, key);
      };
    });
    await page.goto("/audit");
    const main = page.getByRole("main");
    await main.locator("#period").fill("2026-06");
    await main.locator("#regular").fill("1000");
    await main.locator("#actual").fill("1000");
    await main.getByRole("button", { name: "Calculate compensation" }).click();
    await expect(main.locator(".result-banner")).toContainText("Pay matches");
    await main.getByRole("button", { name: "Save audit" }).click();
    await expect(main.getByText(/Could not save this audit/)).toBeVisible();
  } finally {
    await browser.close();
  }
});

test("guest boundaries, local advisor, and consolidated PDF work without credentials", { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL });
    const blocked = await page.request.post("/api/audits", { headers: { Origin: "https://untrusted.example" }, data: { kind: "reset" } });
    expect(blocked.status()).toBe(403);
    const denied = await page.request.post("/api/audits", { headers: { Origin: new URL(baseURL).origin }, data: { kind: "reset" } });
    expect(denied.status()).toBe(401);
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("link", { name: "Continue as guest" })).toBeVisible();
    await page.goto("/advisor");
    const main = page.getByRole("main");
    await main.getByLabel("Your question").fill("How can I check overtime?");
    await main.getByRole("button", { name: "Get guidance" }).click();
    await expect(main.getByText("Deterministic guidance", { exact: true })).toBeVisible();
    await expect(main.getByRole("link", { name: /section 108/ })).toHaveAttribute("href", /bdlaws\.minlaw\.gov\.bd/);
    await page.evaluate(() => {
      const records = ["2026-05", "2026-06"].map((period, index) => ({
        id: crypto.randomUUID(), createdAt: new Date(Date.UTC(2026, 7, index + 1)).toISOString(),
        input: { period, regular: 1000, overtimeHours: 0, overtimeRate: 0, allowances: 0, deductions: 0, actual: 800, source: "synthetic" },
        completedActions: ["preserve"],
      }));
      localStorage.setItem("wageguard.audits.v1", JSON.stringify(records));
    });
    await page.goto("/reports");
    const portfolio = main.locator(".portfolio");
    await portfolio.getByLabel("Data source").selectOption("synthetic");
    await portfolio.getByRole("checkbox").nth(0).check();
    await portfolio.getByRole("checkbox").nth(1).check();
    await expect(portfolio).toContainText("৳2,000");
    const downloadPromise = page.waitForEvent("download");
    await portfolio.getByRole("button", { name: "Download portfolio PDF" }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("wageguard-synthetic-portfolio.pdf");
    const pdf = await readFile(await download.path());
    expect(pdf.toString()).toContain("SYNTHETIC EXAMPLE");
    if (process.env.WAGEGUARD_TEST_PORTFOLIO_PATH) await download.saveAs(process.env.WAGEGUARD_TEST_PORTFOLIO_PATH);
  } finally { await browser.close(); }
});

test("the warmed PWA can reload a manual audit and save a guest result offline", { timeout: 75000 }, async () => {
  const browser = await chromium.launch({ channel });
  try {
    const page = await browser.newPage({ baseURL });
    await page.goto("/audit");
    const manifest = await page.request.get("/manifest.webmanifest");
    expect(manifest.status()).toBe(200);
    expect((await manifest.json()).start_url).toBe("/audit");
    await expect.poll(() => page.evaluate(async () =>
      Boolean(navigator.serviceWorker.controller && await caches.match(new URL("/audit", location.origin).href))),
    { timeout: 30000 }).toBe(true);
    const cacheKeys = await page.evaluate(async () => (await (await caches.open("wageguard-offline-v1")).keys()).map(request => new URL(request.url).pathname));
    expect(cacheKeys.every(path => path === "/audit" || path.startsWith("/_next/static/"))).toBe(true);
    await page.context().setOffline(true);
    await page.reload();
    const main = page.getByRole("main");
    await expect(page.getByText(/Offline\. Manual wage checks/)).toBeVisible();
    await main.locator("#period").fill("2026-06");
    await main.locator("#regular").fill("1000");
    await main.locator("#actual").fill("800");
    await main.getByRole("button", { name: "Calculate compensation" }).click();
    await expect(main.locator(".result-banner")).toContainText("৳200");
    await main.getByRole("button", { name: "Save audit" }).click();
    await expect(main.getByText("Audit saved in this browser.")).toBeVisible();
  } finally { await browser.close(); }
});
