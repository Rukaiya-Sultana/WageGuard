export const scanFields = [
  { key: "period", label: "Pay month", pattern: /^(?:pay (?:month|period)|salary month|month)\b/i },
  { key: "regular", label: "Basic salary", pattern: /^(?:basic (?:salary|pay|wage)|regular compensation)\b/i },
  { key: "overtimeHours", label: "Overtime hours", pattern: /^(?:overtime|ot) hours?\b/i },
  { key: "overtimeRate", label: "Overtime rate shown", pattern: /^(?:overtime|ot) (?:hourly )?rate\b/i },
  { key: "recordedOvertime", label: "Recorded overtime pay", pattern: /^(?:overtime|ot) (?:pay(?:ment)?|amount|earnings)\b/i },
  { key: "allowances", label: "Total allowances", pattern: /^(?:total allowances?|allowances)\b/i },
  { key: "deductions", label: "Recorded deductions", pattern: /^(?:total deductions?|deductions)\b/i },
  { key: "actual", label: "Net pay shown", pattern: /^(?:net (?:payable|payment|pay|salary|amount)|take[- ]home pay|actual payment)\b/i },
] as const;

export type ScanKey = typeof scanFields[number]["key"];
export type OcrLine = { text: string; confidence?: number };
type Candidate = { value?: string; confidence?: number; text: string };
export type ExtractedField = {
  value?: string;
  status: "found" | "low-confidence" | "missing" | "ambiguous";
  confidence?: number;
  lines: string[];
};

const months = "january february march april may june july august september october november december".split(" ");

function normalizeValue(text: string, key: ScanKey) {
  if (key === "period") {
    if (/^(?!0000)\d{4}-(0[1-9]|1[0-2])$/.test(text)) return text;
    const parts = text.toLowerCase().match(/^([a-z]{3,9})[ ,]+([1-9]\d{3})$/);
    if (!parts) return;
    const month = months.findIndex(name => name === parts[1] || name.slice(0, 3) === parts[1]);
    if (month >= 0) return `${parts[2]}-${String(month + 1).padStart(2, "0")}`;
    return;
  }
  const units = key === "overtimeHours" ? /\s*(?:hours?|hrs?|h)$/i
    : key === "overtimeRate" ? /\s*(?:BDT)?\s*\/\s*(?:hours?|hrs?|h)$/i : /\s*(?:BDT|TK\.?|৳)$/i;
  const number = text.replace(units, "").replace(/\s*(?:BDT|TK\.?|৳)$/i, "")
    .trim().replace(/^(?:BDT\b|TK\.?\s|৳)\s*/i, "");
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{1,2})?$/.test(number)) return;
  const value = Number(number.replaceAll(",", ""));
  if (value <= (key === "overtimeHours" ? 744 : 100_000_000)) return String(value);
}

export function parsePayslip(raw: string, detectedLines?: OcrLine[]) {
  const lines: OcrLine[] = detectedLines?.length ? detectedLines : raw.split(/\r?\n/).map(text => ({ text }));
  return Object.fromEntries(scanFields.map(({ key, pattern }) => {
    const candidates: Candidate[] = [];
    for (const line of lines) {
      const text = line.text.trim();
      const label = text.match(pattern)?.[0];
      if (!label) continue;
      const tail = text.slice(label.length).trim().replace(/^[:=|]\s*/, "");
      const confidence = line.confidence !== undefined && Number.isFinite(line.confidence) && line.confidence >= 0 && line.confidence <= 100
        ? line.confidence : undefined;
      candidates.push({ value: normalizeValue(tail, key), confidence, text });
    }
    const candidatesText = candidates.map(item => item.text);
    if (!candidates.length) return [key, { status: "missing", lines: [] }];
    const value = candidates[0].value;
    if (value === undefined || candidates.some(item => item.value !== value)) {
      return [key, { status: "ambiguous", lines: candidatesText }];
    }
    const scores = candidates.flatMap(item => item.confidence === undefined ? [] : [item.confidence]);
    const confidence = scores.length ? Math.min(...scores) : undefined;
    const status = confidence !== undefined && confidence < 80 ? "low-confidence" : "found";
    return [key, { value, confidence, status, lines: candidatesText }];
  })) as Record<ScanKey, ExtractedField>;
}
