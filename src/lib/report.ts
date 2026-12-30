import { calculateAudit, estimateNotice, statusLabels } from "@/domain/audit/engine";
import { categoryLabels, type Finding } from "@/domain/audit/findings";
import type { AuditRecord } from "@/domain/audit/record";

export async function createReport(record: AuditRecord, recurrence?: Finding) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ putOnlyUsedFonts: true });
  const result = calculateAudit(record.input);
  const { input } = result;
  const bdt = (value: number) => `BDT ${value.toFixed(2)}`;

  pdf.setFillColor(16, 44, 38);
  pdf.rect(0, 0, 210, 56, "F");
  pdf.setTextColor(255, 255, 255);
  pdf.setFontSize(12);
  pdf.text("WAGEGUARD / WORKER PAY RECORD", 18, 20);
  pdf.setFontSize(26);
  pdf.text("Wage audit report", 18, 37);
  pdf.setFontSize(11);
  pdf.text(`Pay period ${input.period}`, 18, 47);
  pdf.setTextColor(23, 33, 43);
  pdf.setFontSize(10);
  const source = input.source === "synthetic" ? "Synthetic demonstration figures"
    : input.source === "reviewed-scan" ? "Worker-reviewed OCR and worker-entered figures" : "Worker-entered figures";
  pdf.text([`Audit ID: ${record.id}`, `Saved (UTC): ${record.createdAt}`, `Generated (UTC): ${new Date().toISOString()}`, `Source: ${source}`], 18, 68);

  const lines = [
    ["Regular compensation", bdt(input.regular)],
    ["Overtime hours", String(input.overtimeHours)],
    ["Hourly overtime rate", bdt(input.overtimeRate)],
    ["Estimated overtime (hours x rate)", bdt(result.overtime)],
    ["Recorded overtime amount", input.recordedOvertime === undefined ? "Not supplied" : bdt(input.recordedOvertime)],
    ["Allowances", bdt(input.allowances)],
    ["Gross estimate", bdt(result.gross)],
    ["Recorded deductions", bdt(input.deductions)],
    ["Independently expected deductions", input.expectedDeductions === undefined ? "Not supplied" : bdt(input.expectedDeductions)],
    ["Deductions used in net estimate", bdt(result.deductionsUsed)],
    ["Expected net pay", bdt(result.expected)],
    ["Actual payment", bdt(input.actual)],
    ["Difference (expected minus actual)", bdt(result.difference)],
    ["Difference as percentage of expected pay", result.percentage === null ? "Unavailable (zero expected pay)" : `${result.percentage}%`],
  ];
  lines.forEach(([label, value], index) => {
    const y = 100 + index * 8.5;
    pdf.text(label, 18, y);
    pdf.text(value, 192, y, { align: "right" });
    pdf.setDrawColor(221, 230, 225);
    pdf.line(18, y + 3, 192, y + 3);
  });
  pdf.setFontSize(14);
  pdf.text(statusLabels[result.status], 18, 221);
  pdf.setFontSize(10);
  pdf.text(pdf.splitTextToSize(estimateNotice + " This report is a calculation summary and carries no legal certification. Keep original pay records with it.", 174), 18, 232);
  const sourceLimit = input.source === "synthetic" ? "The figures in this demonstration are fictional."
    : input.source === "reviewed-scan" ? "OCR can misread text. The original image and raw OCR text are excluded from this report."
      : "The supplied figures were entered manually and have not been independently verified.";
  pdf.text(pdf.splitTextToSize(sourceLimit, 174), 18, 252);

  let y = 0;
  function findingsPage() {
    pdf.addPage();
    pdf.setFillColor(16, 44, 38);
    pdf.rect(0, 0, 210, 27, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(16);
    pdf.text("Discrepancy findings", 18, 18);
    pdf.setTextColor(23, 33, 43);
    y = 40;
  }
  function paragraph(text: string, size = 10) {
    pdf.setFontSize(size);
    const lines: string[] = pdf.splitTextToSize(text, 174);
    for (const line of lines) {
      if (y > 265) findingsPage();
      pdf.setFontSize(size);
      pdf.text(line, 18, y);
      y += size > 10 ? 6 : 5;
    }
    y += 2;
  }

  findingsPage();
  paragraph("Findings use supplied or reviewed inputs. Line-item and net differences may overlap and should never be added together.");
  const findings = recurrence ? [...result.findings, recurrence] : result.findings;
  if (!findings.length) paragraph("No differences were found in the comparisons supported by these inputs.");
  for (const finding of findings) {
    if (y > 225) findingsPage();
    paragraph(finding.title, 13);
    paragraph(`${categoryLabels[finding.category]} | ${finding.certainty}`);
    if (finding.difference !== null) paragraph(`Estimated difference: ${bdt(finding.difference)}`);
    paragraph(finding.explanation);
    for (const item of finding.evidence) {
      paragraph(`${item.label}: ${typeof item.value === "number" && item.unit === "BDT" ? bdt(item.value) : item.value}`);
    }
    paragraph(`Next step: ${finding.nextAction}`);
    y += 5;
  }
  const pages = pdf.getNumberOfPages();
  for (let index = 1; index <= pages; index += 1) {
    pdf.setPage(index);
    pdf.setTextColor(82, 98, 91);
    pdf.setFontSize(9);
    pdf.text(`WageGuard | ${input.period} | Estimated result`, 18, 282);
    pdf.text(`${index} / ${pages}`, 192, 282, { align: "right" });
  }
  return pdf;
}

export async function downloadReport(record: AuditRecord, recurrence?: Finding) {
  const pdf = await createReport(record, recurrence);
  const { input } = record;
  pdf.save(`wageguard-${input.period}-${record.id.slice(0, 8)}.pdf`);
}
