export const samples = [
  { id: "matched", title: "Correct compensation", period: "2026-04", basic: "15,000.00", hours: "10.00", rate: "150.00", overtime: "1,500.00", allowances: "1,000.00", deductions: "500.00", net: "17,000.00", items: [] },
  { id: "overtime", title: "Potential overtime underpayment", period: "2026-05", basic: "15,000.00", hours: "12.00", rate: "150.00", overtime: "1,200.00", allowances: "1,000.00", deductions: "500.00", net: "16,700.00", items: [] },
  { id: "itemized", title: "Multiple allowances and deductions", period: "2026-06", basic: "18,000.00", hours: "8.00", rate: "200.00", overtime: "1,600.00", allowances: "2,400.00", deductions: "900.00", net: "21,100.00",
    items: ["Housing allowance: 1,500.00", "Meal allowance: 900.00", "Advance deduction: 600.00", "Other deduction: 300.00"] },
] as const;

export async function makeSamplePayslip(sample: typeof samples[number]) {
  const canvas = document.createElement("canvas");
  canvas.width = 1040;
  canvas.height = 875;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#102c26";
  context.font = "bold 45px Arial";
  context.fillText("WageGuard sample payslip", 64, 86);
  context.font = "bold 26px Arial";
  context.fillText("SYNTHETIC DEMONSTRATION", 65, 132);
  context.fillStyle = "#10b981";
  context.fillRect(65, 159, 900, 3);
  context.fillStyle = "#17212b";
  context.font = "32px Arial";
  const rows = [
    `Pay period: ${sample.period}`, `Basic salary: ${sample.basic} BDT`,
    `Overtime hours: ${sample.hours}`, `Overtime rate: ${sample.rate} BDT`,
    `Overtime pay: ${sample.overtime} BDT`, `Total allowances: ${sample.allowances} BDT`,
    `Total deductions: ${sample.deductions} BDT`, `Net pay: ${sample.net} BDT`,
    ...sample.items,
  ];
  rows.forEach((row, index) => context.fillText(row, 65, 216 + index * 48));
  context.font = "22px Arial";
  context.fillText("Fictional figures for testing WageGuard", 65, 823);
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not create sample");
  return new File([blob], `wageguard-synthetic-${sample.id}.png`, { type: "image/png" });
}
