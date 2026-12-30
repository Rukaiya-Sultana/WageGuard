import { parsePayslip } from "@/domain/ocr/parser";

export async function scanPayslip(file: File, signal: AbortSignal, progress: (value: number, label: string) => void) {
  const { createWorker, OEM, PSM } = await import("tesseract.js");
  signal.throwIfAborted();
  let interrupt: (reason: unknown) => void = () => {};
  const interrupted = new Promise<never>((_, reject) => { interrupt = reject; });
  const stop = () => interrupt(signal.reason);
  signal.addEventListener("abort", stop, { once: true });
  const timer = window.setTimeout(() => interrupt(new Error("OCR timed out")), 90_000);
  const root = new URL("/ocr-runtime/", window.location.origin).href;
  const worker = createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: `${root}worker.min.js`,
    corePath: root,
    langPath: root.slice(0, -1),
    workerBlobURL: false,
    cacheMethod: "none",
    errorHandler: interrupt,
    logger: ({ status, progress: value }) => {
      if (status === "recognizing text") progress(25 + Math.round(value * 74), "Reading payslip text");
      else if (status === "initializing api") progress(23, "Starting the OCR engine");
      else if (status === "loading language traineddata") progress(10 + Math.round(value * 10), "Loading the English model");
    },
  });
  try {
    const instance = await Promise.race([worker, interrupted]);
    await Promise.race([instance.setParameters({ tessedit_pageseg_mode: PSM.AUTO }), interrupted]);
    const { data } = await Promise.race([instance.recognize(file, {}, { text: true, blocks: true }), interrupted]);
    if (!data.text.trim()) throw new Error("No readable text");
    const lines = data.blocks?.flatMap(block => block.paragraphs.flatMap(paragraph => paragraph.lines));
    return { text: data.text, confidence: data.confidence, fields: parsePayslip(data.text, lines) };
  } finally {
    window.clearTimeout(timer);
    signal.removeEventListener("abort", stop);
    void worker.then(instance => instance.terminate()).catch(() => {});
  }
}

export type ScanResult = Awaited<ReturnType<typeof scanPayslip>>;
