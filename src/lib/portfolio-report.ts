import { portfolioMethod, type Portfolio } from "@/domain/audit/portfolio";

export async function createPortfolioReport(portfolio: Portfolio) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ putOnlyUsedFonts: true });
  const bdt = (value: number) => `BDT ${value.toFixed(2)}`;
  let y = 0;

  function header(first: boolean) {
    pdf.setFillColor(16, 44, 38);
    pdf.rect(0, 0, 210, 32, "F");
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(first ? 21 : 15);
    pdf.text(first ? "Worker evidence portfolio" : "Monthly comparison (continued)", 16, 19);
    pdf.setTextColor(23, 33, 43);
    y = 43;
  }

  function paragraph(text: string) {
    pdf.setFontSize(10);
    const lines: string[] = pdf.splitTextToSize(text, 178);
    pdf.text(lines, 16, y);
    y += lines.length * 5 + 3;
  }

  function tableHead() {
    pdf.setFontSize(9);
    pdf.text("Pay month", 16, y);
    pdf.text("Expected", 78, y, { align: "right" });
    pdf.text("Received", 120, y, { align: "right" });
    pdf.text("Difference", 163, y, { align: "right" });
    pdf.text("Checklist", 194, y, { align: "right" });
    y += 7;
  }

  header(true);
  paragraph(portfolio.source === "synthetic" ? "SYNTHETIC EXAMPLE - fictional figures only." : "Source: selected worker-entered and reviewed audit figures.");
  paragraph(`Generated ${new Date().toISOString().slice(0, 10)} (UTC). ${portfolio.rows.length} pay months.`);
  paragraph(`Expected ${bdt(portfolio.totalExpected)} | Received ${bdt(portfolio.totalActual)}`);
  paragraph(`Signed net difference ${bdt(portfolio.netDifference)} | Total estimated shortfall ${bdt(portfolio.totalShortfall)}`);
  paragraph(`Checklist progress: ${portfolio.stepsComplete} of ${portfolio.stepsTotal} steps complete.`);
  paragraph(`Recurring categories: ${portfolio.recurringCategories.length ? portfolio.recurringCategories.map(item => `${item.label} (${item.periods.length} months)`).join(", ") : "none identified"}.`);
  paragraph(portfolioMethod);
  paragraph("Estimates based on supplied figures. No legal certification. Keep original pay records separately. Line-item differences may overlap the net estimate.");
  y += 5;
  tableHead();
  for (const row of portfolio.rows) {
    if (y > 268) { pdf.addPage(); header(false); tableHead(); }
    pdf.text(row.period, 16, y);
    pdf.text(bdt(row.result.expected), 78, y, { align: "right" });
    pdf.text(bdt(row.result.input.actual), 120, y, { align: "right" });
    pdf.text(bdt(row.result.difference), 163, y, { align: "right" });
    pdf.text(`${row.completed}/${row.steps}`, 194, y, { align: "right" });
    pdf.setDrawColor(220, 228, 221);
    pdf.line(16, y + 2, 194, y + 2);
    y += 7;
  }
  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    pdf.setPage(page);
    pdf.setFontSize(9);
    pdf.text("WageGuard | Estimated results", 16, 282);
    pdf.text(`${page} / ${pages}`, 194, 282, { align: "right" });
  }
  return pdf;
}

export async function downloadPortfolio(portfolio: Portfolio) {
  const pdf = await createPortfolioReport(portfolio);
  pdf.save(`wageguard-${portfolio.source === "synthetic" ? "synthetic-" : ""}portfolio.pdf`);
}
