"use client";

import Link from "next/link";
import { useAudits } from "@/lib/audit-store";
import { summarizeHistory } from "@/domain/audit/history";
import { useLanguage } from "@/lib/language";
import benchmark from "@/content/benchmark.json";

type Measurements = {
  audit: { passed: number; total: number } | null;
  ocr: { fieldsCorrect: number; fieldsTotal: number; runs: number; medianMs: number; minMs: number; maxMs: number } | null;
  workflow: { completed: number; total: number } | null;
};

const measurements: Measurements = benchmark;

export function BenchmarkSummary() {
  const { t, language } = useLanguage();
  const { audit, ocr, workflow } = measurements;
  const recorded = new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(benchmark.recordedOn));
  return <section className="panel readable" id="benchmark">
    <h2>{t("Synthetic benchmark")}</h2>
    <p>{t("These results use three generated English payslip designs. They measure this build under test conditions and do not estimate accuracy on real payslips or real-world outcomes.")}</p>
    {audit && ocr && workflow ? <dl className="breakdown">
      <div><dt>{t("Audit fixtures passed")}</dt><dd>{t("{passed} of {total}", audit)}</dd></div>
      <div><dt>{t("OCR fields matching fixture values")}</dt><dd>{t("{passed} of {total}", { passed: ocr.fieldsCorrect, total: ocr.fieldsTotal })}</dd></div>
      <div><dt>{t("OCR processing time (median; range)")}</dt><dd>{t("{median} ms; {min}–{max} ms", { median: ocr.medianMs, min: ocr.minMs, max: ocr.maxMs })}</dd></div>
      <div><dt>{t("Completed browser workflows")}</dt><dd>{t("{passed} of {total}", { passed: workflow.completed, total: workflow.total })}</dd></div>
    </dl> : <p>{t("Benchmark measurements are unavailable.")}</p>}
    <p className="small">{t("Timing starts when extraction is selected and ends when review appears. It includes worker and model setup.")}</p>
    <p className="small">{t("Recorded {date} on Windows with {browser}.", { date: recorded, browser: benchmark.environment.browser })}</p>
    <p>{t("Run the benchmark with the app running locally.")} <code>npm run benchmark</code></p>
  </section>;
}

export function Impact() {
  const { t, number, money } = useLanguage();
  const { records, error } = useAudits();
  const summary = summarizeHistory(records);
  return <section className="panel impact" aria-labelledby="impact-title">
    <div className="panel-heading"><div><h2 id="impact-title">{t("Impact in this browser")}</h2><p className="small">{t("Personal audit activity only. Estimated differences do not measure wages recovered.")}</p></div><Link className="text-link small" href="/docs#impact-method">{t("How these totals are calculated")}</Link></div>
    {error ? <p className="notice">{t("Saved audit data is unavailable.")}</p> : <>
      <dl>
        <div><dt>{t("Completed audits")}</dt><dd>{number(summary.completedCount)}</dd></div>
        <div><dt>{t("Total estimated shortfall")}</dt><dd>{money(summary.totalShortfall)}</dd></div>
        <div><dt>{t("Recurring discrepancy categories")}</dt><dd>{number(summary.recurringCategories.length)}</dd></div>
        <div><dt>{t("Expected versus received")}</dt><dd>{money(summary.totalExpected)} <span>/</span> {money(summary.totalActual)}</dd></div>
      </dl>
      {!summary.completedCount && <p className="small">{t("Save an audit using your own pay details to see personal totals.")}</p>}
    </>}
  </section>;
}
