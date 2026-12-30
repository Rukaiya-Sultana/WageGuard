import { calculateAudit, estimateNotice, statusLabels } from "@/domain/audit/engine";
import type { AuditRecord } from "@/domain/audit/record";

export async function downloadReport(record: AuditRecord) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF();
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
  pdf.text([`Audit ID: ${record.id}`, `Recorded (UTC): ${record.createdAt}`, "Source: worker-entered figures"], 18, 68);

  const lines = [
    ["Regular compensation", bdt(input.regular)],
    [`Overtime (${input.overtimeHours} hours x ${bdt(input.overtimeRate)}/hour)`, bdt(result.overtime)],
    ["Allowances", bdt(input.allowances)],
    ["Gross estimate", bdt(result.gross)],
    ["Deductions", bdt(input.deductions)],
    ["Expected net pay", bdt(result.expected)],
    ["Actual payment", bdt(input.actual)],
    ["Difference (expected minus actual)", bdt(result.difference)],
  ];
  lines.forEach(([label, value], index) => {
    const y = 95 + index * 10;
    pdf.text(label, 18, y);
    pdf.text(value, 192, y, { align: "right" });
    pdf.setDrawColor(221, 230, 225);
    pdf.line(18, y + 3, 192, y + 3);
  });
  pdf.setFontSize(14);
  pdf.text(statusLabels[result.status], 18, 185);
  pdf.setFontSize(10);
  pdf.text(pdf.splitTextToSize(estimateNotice + " Keep original pay records together with this report.", 174), 18, 196);
  pdf.save(`wageguard-${input.period}-${record.id.slice(0, 8)}.pdf`);
}
