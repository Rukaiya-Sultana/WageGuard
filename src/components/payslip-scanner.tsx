"use client";

import { useLanguage } from "@/lib/language";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, Download, FileImage, LockKeyhole, ScanLine, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { scanFields, type ScanKey } from "@/domain/ocr/parser";
import { validatePayslipFile } from "@/domain/ocr/file-validation";
import { scanPayslip, type ScanResult } from "@/lib/payslip-ocr";
import { makeSamplePayslip, samples } from "@/lib/synthetic-payslips";

export type ReviewedScan = { values: Partial<Record<ScanKey, string>>; synthetic: boolean };

const fieldStatus = {
  found: "Detected",
  missing: "Missing",
  ambiguous: "Ambiguous",
  "low-confidence": "Low confidence",
};

export function PayslipScanner({ onConfirm, onStage }: {
  onConfirm: (scan: ReviewedScan) => void;
  onStage: (stage: "Upload" | "Extract" | "Review") => void;
}) {
  const { t, number } = useLanguage();
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [problem, setProblem] = useState("");
  const [progress, setProgress] = useState({ value: 0, label: "Preparing local OCR" });
  const [result, setResult] = useState<ScanResult>();
  const picker = useRef<HTMLInputElement>(null);
  const review = useRef<HTMLHeadingElement>(null);
  const job = useRef<AbortController | null>(null);

  useEffect(() => () => job.current?.abort(), []);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  async function selectFile(next?: File) {
    if (!next || job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setBusy(true);
    setProblem("");
    setResult(undefined);
    setFile(undefined);
    setPreview("");
    onStage("Upload");
    try {
      const invalid = await validatePayslipFile(next);
      if (invalid) {
        setProblem(invalid);
        return;
      }
      const image = await createImageBitmap(next);
      const tooLarge = image.width * image.height > 16_000_000 || Math.max(image.width, image.height) > 8192;
      image.close();
      if (controller.signal.aborted) return;
      if (tooLarge) {
        setProblem("Choose an image under 16 megapixels with both sides at most 8,192 pixels.");
        return;
      }
      setPreview(URL.createObjectURL(next));
      setFile(next);
    } catch {
      if (!controller.signal.aborted) setProblem("This image could not be opened. Try a different image or enter the details manually.");
    } finally {
      if (job.current === controller) {
        job.current = null;
        setBusy(false);
      }
    }
  }

  async function extract() {
    if (!file || job.current) return;
    const controller = new AbortController();
    job.current = controller;
    setBusy(true);
    setProblem("");
    setProgress({ value: 1, label: "Preparing local OCR" });
    onStage("Extract");
    try {
      const extracted = await scanPayslip(file, controller.signal, (value, label) => {
        if (!controller.signal.aborted) setProgress(current => ({ value: Math.max(value, current.value), label }));
      });
      if (controller.signal.aborted) return;
      setResult(extracted);
      onStage("Review");
      requestAnimationFrame(() => review.current?.focus());
    } catch {
      if (!controller.signal.aborted) {
        setProblem("Text extraction did not finish. Try a clearer image, retry the scan, or enter the details manually.");
        onStage("Upload");
      }
    } finally {
      if (job.current === controller) {
        job.current = null;
        setBusy(false);
      }
    }
  }

  function cancel() {
    const controller = job.current;
    job.current = null;
    controller?.abort();
    setBusy(false);
    onStage("Upload");
  }

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(scanFields.map(({ key }) => [key, String(form.get(key) ?? "").trim()]));
    onConfirm({ values, synthetic: form.has("synthetic") || isMarkedSample });
  }

  async function getSample(sample: typeof samples[number], download: boolean) {
    try {
      const image = await makeSamplePayslip(sample);
      if (!download) {
        await selectFile(image);
        return;
      }
      const url = URL.createObjectURL(image);
      const link = document.createElement("a");
      link.href = url;
      link.download = image.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setProblem("The sample image could not be generated in this browser.");
    }
  }

  const isMarkedSample = Boolean(file?.name.startsWith("wageguard-synthetic-") || /synthetic demonstration|wageguard sample payslip/i.test(result?.text ?? ""));

  return <div className="scanner-grid">
    <section className="panel scanner-document">
      <h2>{t("Payslip image")}</h2>
      <p className="small">{t("PNG, JPG or JPEG · up to 8 MB")}</p>
      <p className="small">{t("Text recognition currently reads English only. You can enter Bangla or English digits manually.")}</p>
      <input ref={picker} type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" aria-label={t("Choose payslip file")} className="sr-only" tabIndex={-1}
        onChange={event => { void selectFile(event.target.files?.[0]); event.target.value = ""; }} />
      {preview ? <figure className="scan-preview">
        {/* The local blob URL is never remote or processed by the image optimizer. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt={t("Selected payslip preview")} />
        <figcaption><FileImage size={15} /> {file?.name}</figcaption>
      </figure> : <div className={`dropzone ${dragging ? "is-dragging" : ""}`}
        onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={event => { event.preventDefault(); setDragging(false); if (event.dataTransfer.files.length > 1) setProblem("Choose one payslip image at a time."); else void selectFile(event.dataTransfer.files[0]); }}>
        <span className="feature-icon"><Upload size={22} /></span>
        <p>{t("Drag a payslip image here")}</p>
        <Button className="action" variant="outline" disabled={busy} onClick={() => picker.current?.click()}>{t("Choose image")}</Button>
      </div>}
      {file && !result && <div className="actions">
        <Button className="action" disabled={busy} onClick={() => void extract()}><ScanLine /> {t("Extract text")}</Button>
        <Button className="action" variant="outline" disabled={busy} onClick={() => picker.current?.click()}>{t("Replace image")}</Button>
      </div>}
      {file && result && <Button className="action" variant="outline" disabled={busy} onClick={() => picker.current?.click()}>{t("Replace image")}</Button>}
      {busy && file && <div className="scan-progress">
        <label htmlFor="scan-progress"><span role="status">{t(progress.label)}</span> <span aria-hidden="true">{number(progress.value)}%</span></label>
        <progress id="scan-progress" value={progress.value} max={100} />
        <Button variant="outline" className="action" onClick={cancel}>{t("Cancel extraction")}</Button>
      </div>}
      {problem && <p className="notice" role="alert">{t(problem)}</p>}
      <p className="privacy-line"><LockKeyhole size={15} /> {t("Your image and raw text stay in this browser session.")}</p>
    </section>
    {result ? <section className="panel">
      <h2 ref={review} tabIndex={-1}>{t("Review extracted values")}</h2>
      <p className="small">{t("Check each line against the image. Confirm that net pay matches the amount you actually received and verify the overtime rate shown.")}</p>
      {Number.isFinite(result.confidence) && <p className="scan-confidence"><span className="tag">{t("OCR confidence")} {number(Math.round(result.confidence))}%</span> {t("Engine score for text recognition only.")}</p>}
      <form onSubmit={confirm} className="scan-review">
        <div className="field-grid">{scanFields.map(({ key, label }) => {
          const field = result.fields[key];
          return <div className="field" key={key}>
            <Label htmlFor={`review-${key}`}>{t(label)}</Label>
            <Input id={`review-${key}`} name={key} defaultValue={field.value ?? ""} type={key === "period" ? "month" : "text"} inputMode={key === "period" ? undefined : "decimal"} aria-describedby={`confidence-${key}`} />
            <p className={field.status === "found" ? "small" : "scan-warning"} id={`confidence-${key}`}>
              {t(fieldStatus[field.status])}{field.confidence === undefined ? "" : ` · ${t("{value}% line confidence", { value: Math.round(field.confidence) })}`}
            </p>
            {field.status === "ambiguous" && <p lang="en" className="small scan-source-line">{field.lines.join(" / ")}</p>}
          </div>;
        })}</div>
        <details className="chart-data"><summary>{t("View raw OCR text")}</summary><pre lang="en" className="raw-ocr">{result.text}</pre></details>
        {isMarkedSample ? <p className="small"><span className="tag">{t("Synthetic sample")}</span> {t("Excluded from personal analytics.")}</p>
          : <label className="scan-check"><input type="checkbox" name="synthetic" /> {t("This payslip contains synthetic demo data.")}</label>}
        <label className="scan-check"><input type="checkbox" name="confirmed" required /> {t("I reviewed the extracted values and will fill any missing details before calculating.")}</label>
        <Button className="action" type="submit">{t("Use reviewed values")} <ArrowRight /></Button>
      </form>
    </section> : <section className="panel sample-list">
      <div className="panel-heading"><div><h2>{t("Try a sample payslip")}</h2><p className="small">{t("Original demonstration images with fictional pay figures.")}</p></div><span className="tag">{t("Synthetic data")}</span></div>
      <ul>{samples.map(sample => <li key={sample.id}>
        <strong>{t(sample.title)}</strong>
        <div className="actions">
          <Button variant="outline" className="action" disabled={busy} aria-label={t("Use sample: {title}", { title: t(sample.title) })} onClick={() => void getSample(sample, false)}>{t("Use sample")}</Button>
          <Button variant="outline" className="action" aria-label={t("Download sample: {title}", { title: t(sample.title) })} onClick={() => void getSample(sample, true)}><Download /> PNG</Button>
        </div>
      </li>)}</ul>
    </section>}
  </div>;
}
