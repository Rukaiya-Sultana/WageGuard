"use client";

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
      <h2>Payslip image</h2>
      <p className="small">PNG, JPG or JPEG · up to 8 MB</p>
      <input ref={picker} type="file" accept=".png,.jpg,.jpeg,image/png,image/jpeg" aria-label="Choose payslip file" className="sr-only" tabIndex={-1}
        onChange={event => { void selectFile(event.target.files?.[0]); event.target.value = ""; }} />
      {preview ? <figure className="scan-preview">
        {/* The local blob URL is never remote or processed by the image optimizer. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt="Selected payslip preview" />
        <figcaption><FileImage size={15} /> {file?.name}</figcaption>
      </figure> : <div className={`dropzone ${dragging ? "is-dragging" : ""}`}
        onDragOver={event => { event.preventDefault(); if (!busy) setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={event => { event.preventDefault(); setDragging(false); if (event.dataTransfer.files.length > 1) setProblem("Choose one payslip image at a time."); else void selectFile(event.dataTransfer.files[0]); }}>
        <span className="feature-icon"><Upload size={22} /></span>
        <p>Drag a payslip image here</p>
        <Button className="action" variant="outline" disabled={busy} onClick={() => picker.current?.click()}>Choose image</Button>
      </div>}
      {file && !result && <div className="actions">
        <Button className="action" disabled={busy} onClick={() => void extract()}><ScanLine /> Extract text</Button>
        <Button className="action" variant="outline" disabled={busy} onClick={() => picker.current?.click()}>Replace image</Button>
      </div>}
      {file && result && <Button className="action" variant="outline" disabled={busy} onClick={() => picker.current?.click()}>Replace image</Button>}
      {busy && file && <div className="scan-progress">
        <label htmlFor="scan-progress" role="status">{progress.label} <span>{progress.value}%</span></label>
        <progress id="scan-progress" value={progress.value} max={100} />
        <Button variant="outline" className="action" onClick={cancel}>Cancel extraction</Button>
      </div>}
      {problem && <p className="notice" role="alert">{problem}</p>}
      <p className="privacy-line"><LockKeyhole size={15} /> Your image and raw text stay in this browser session.</p>
    </section>
    {result ? <section className="panel">
      <h2 ref={review} tabIndex={-1}>Review extracted values</h2>
      <p className="small">Check each line against the image. Confirm that net pay matches the amount you actually received and verify the overtime rate shown.</p>
      {Number.isFinite(result.confidence) && <p className="scan-confidence"><span className="tag">OCR confidence {Math.round(result.confidence)}%</span> Engine score for text recognition only.</p>}
      <form onSubmit={confirm} className="scan-review">
        <div className="field-grid">{scanFields.map(({ key, label }) => {
          const field = result.fields[key];
          return <div className="field" key={key}>
            <Label htmlFor={`review-${key}`}>{label}</Label>
            <Input id={`review-${key}`} name={key} defaultValue={field.value ?? ""} type={key === "period" ? "month" : "text"} inputMode={key === "period" ? undefined : "decimal"} aria-describedby={`confidence-${key}`} />
            <p className={field.status === "found" ? "small" : "scan-warning"} id={`confidence-${key}`}>
              {fieldStatus[field.status]}{field.confidence === undefined ? "" : ` · ${Math.round(field.confidence)}% line confidence`}
            </p>
            {field.status === "ambiguous" && <p className="small scan-source-line">{field.lines.join(" / ")}</p>}
          </div>;
        })}</div>
        <details className="chart-data"><summary>View raw OCR text</summary><pre className="raw-ocr">{result.text}</pre></details>
        {isMarkedSample ? <p className="small"><span className="tag">Synthetic sample</span> Excluded from personal analytics.</p>
          : <label className="scan-check"><input type="checkbox" name="synthetic" /> This payslip contains synthetic demo data.</label>}
        <label className="scan-check"><input type="checkbox" name="confirmed" required /> I reviewed the extracted values and will fill any missing details before calculating.</label>
        <Button className="action" type="submit">Use reviewed values <ArrowRight /></Button>
      </form>
    </section> : <section className="panel sample-list">
      <div className="panel-heading"><div><h2>Try a sample payslip</h2><p className="small">Original demonstration images with fictional pay figures.</p></div><span className="tag">Synthetic data</span></div>
      <ul>{samples.map(sample => <li key={sample.id}>
        <strong>{sample.title}</strong>
        <div className="actions">
          <Button variant="outline" className="action" disabled={busy} aria-label={`Use sample: ${sample.title}`} onClick={() => void getSample(sample, false)}>Use sample</Button>
          <Button variant="outline" className="action" aria-label={`Download sample: ${sample.title}`} onClick={() => void getSample(sample, true)}><Download /> PNG</Button>
        </div>
      </li>)}</ul>
    </section>}
  </div>;
}
