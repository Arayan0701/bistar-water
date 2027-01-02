import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { existsSync } from "fs";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import {
  buildMonthlyStockReport,
  type MonthlyStockReportData,
  type ReportTillMode,
} from "@/lib/monthly-stock-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NAVY = "#0F172A";
const WATER_BLUE = "#0284C7";
const BISTAR_PINK = "#D80880";
const LIGHT_BLUE_BG = "#F0F9FF";
const ALT_ROW_BG = "#F8FAFC";
const BORDER_COLOR = "#CBD5E1";
const MUTED = "#64748B";

function fmtNum(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  return v.toLocaleString("en-IN");
}

function generatePdfBuffer(report: MonthlyStockReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margin: 40,
      bufferPages: true,
      info: {
        Title: `Bistar Monthly Stock Report - ${report.monthName} ${report.year}`,
        Author: "Bistar Beverages Pvt. Ltd.",
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width - 80; // 40px margin each side
    const logoPath = path.join(process.cwd(), "public", "images", "logos", "bistar.png");
    const hasLogo = existsSync(logoPath);

    const drawHeader = (subtitle: string) => {
      const startY = 32;
      if (hasLogo) {
        try {
          doc.image(logoPath, 40, startY, { height: 26 });
        } catch {
          doc.font("Helvetica-Bold").fontSize(14).fillColor(BISTAR_PINK).text("BISTAR", 40, startY);
        }
      } else {
        doc.font("Helvetica-Bold").fontSize(14).fillColor(BISTAR_PINK).text("BISTAR", 40, startY);
      }

      doc
        .font("Helvetica-Bold")
        .fontSize(11)
        .fillColor(NAVY)
        .text("MONTHLY STOCK REPORT", 40, startY + 2, { align: "right", width: pageWidth });

      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor(MUTED)
        .text(
          `${report.monthName} ${report.year}  |  ${subtitle}`,
          40,
          startY + 16,
          { align: "right", width: pageWidth }
        );

      doc
        .moveTo(40, startY + 34)
        .lineTo(40 + pageWidth, startY + 34)
        .lineWidth(1)
        .strokeColor(BISTAR_PINK)
        .stroke();

      doc.y = startY + 46;
    };

    const drawTableRow = (
      cols: Array<{ text: string; width: number; align?: "left" | "right" | "center" }>,
      y: number,
      options: { bg?: string; color?: string; bold?: boolean; height?: number; fontSize?: number } = {}
    ) => {
      const h = options.height ?? 20;
      const fontSize = options.fontSize ?? 8.5;

      if (options.bg) {
        doc.rect(40, y, pageWidth, h).fill(options.bg);
      }
      doc
        .rect(40, y, pageWidth, h)
        .lineWidth(0.5)
        .strokeColor(BORDER_COLOR)
        .stroke();

      let x = 40;
      doc
        .font(options.bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(fontSize)
        .fillColor(options.color ?? NAVY);

      for (const col of cols) {
        doc.text(col.text, x + 5, y + (h - fontSize) / 2 - 1, {
          width: col.width - 10,
          align: col.align ?? "left",
          ellipsis: true,
          lineBreak: false,
        });
        x += col.width;
      }
    };

    // ==================== PAGE 1: MONTHLY SUMMARY ====================
    drawHeader(`Period: ${report.periodStartIso} to ${report.cutoffDateIso ?? "—"}`);

    doc.font("Helvetica-Bold").fontSize(20).fillColor(NAVY).text("BISTAR WATER", 40, doc.y);
    doc.font("Helvetica-Bold").fontSize(13).fillColor(WATER_BLUE).text("MONTHLY STOCK REPORT", 40, doc.y + 4);
    doc.moveDown(0.8);

    // Metadata box
    const metaY = doc.y;
    doc.rect(40, metaY, pageWidth, 64).fill(LIGHT_BLUE_BG);
    doc.rect(40, metaY, pageWidth, 64).lineWidth(0.8).strokeColor(WATER_BLUE).stroke();

    doc.font("Helvetica-Bold").fontSize(9).fillColor(NAVY);
    doc.text(`Month & Year: ${report.monthName} ${report.year}`, 54, metaY + 12);
    doc.text(`Reporting Period: ${report.periodStartIso} to ${report.cutoffDateIso ?? "—"}`, 54, metaY + 28);
    doc.text(`Actual Cutoff Date: ${report.cutoffDateIso ?? "—"}`, 54, metaY + 44);
    doc.text(`Generated On: ${report.generatedAtIso}`, 320, metaY + 12);
    doc.text("Company: Bistar Beverages Pvt. Ltd.", 320, metaY + 28);

    doc.y = metaY + 84;

    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor(NAVY)
      .text("Monthly Production & Sales Summary", 40, doc.y);
    doc.moveDown(0.5);

    const sumCols = [
      { label: "Particulars", width: pageWidth * 0.4, align: "left" as const },
      { label: "Chibhda", width: pageWidth * 0.2, align: "right" as const },
      { label: "Rajkot", width: pageWidth * 0.2, align: "right" as const },
      { label: "Grand Total", width: pageWidth * 0.2, align: "right" as const },
    ];

    let y = doc.y;
    drawTableRow(
      sumCols.map((c) => ({ text: c.label, width: c.width, align: c.align })),
      y,
      { bg: NAVY, color: "#FFFFFF", bold: true, height: 24, fontSize: 9.5 }
    );
    y += 24;

    drawTableRow(
      [
        { text: "Total Production (Cartons)", width: sumCols[0].width, align: "left" },
        { text: fmtNum(report.summary.chibhdaProduction), width: sumCols[1].width, align: "right" },
        { text: fmtNum(report.summary.rajkotProduction), width: sumCols[2].width, align: "right" },
        { text: fmtNum(report.summary.grandTotalProduction), width: sumCols[3].width, align: "right" },
      ],
      y,
      { bg: "#FFFFFF", bold: true, height: 24, fontSize: 9.5 }
    );
    y += 24;

    drawTableRow(
      [
        { text: "Total Sales (Cartons)", width: sumCols[0].width, align: "left" },
        { text: fmtNum(report.summary.chibhdaSales), width: sumCols[1].width, align: "right" },
        { text: fmtNum(report.summary.rajkotSales), width: sumCols[2].width, align: "right" },
        { text: fmtNum(report.summary.grandTotalSales), width: sumCols[3].width, align: "right" },
      ],
      y,
      { bg: ALT_ROW_BG, bold: true, height: 24, fontSize: 9.5 }
    );
    y += 32;

    if (report.missingDates.length > 0) {
      doc
        .font("Helvetica")
        .fontSize(8.5)
        .fillColor(BISTAR_PINK)
        .text(
          `Note: ${report.missingDates.length} date(s) in ${report.monthName} ${report.year} have incomplete or missing Daily Closing entries.`,
          40,
          y,
          { width: pageWidth }
        );
    }

    // ==================== PAGE 2: PRODUCT-WISE STOCK POSITION ====================
    doc.addPage();
    drawHeader("Product-Wise Stock Position");

    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor(NAVY)
      .text("PRODUCT-WISE STOCK POSITION", 40, doc.y);
    doc.moveDown(0.4);

    const prodCols = [
      { label: "Product Name", width: pageWidth * 0.34, align: "left" as const },
      { label: "SKU / Variant", width: pageWidth * 0.24, align: "left" as const },
      { label: "Chibhda Stock", width: pageWidth * 0.14, align: "right" as const },
      { label: "Rajkot Stock", width: pageWidth * 0.14, align: "right" as const },
      { label: "Total Stock", width: pageWidth * 0.14, align: "right" as const },
    ];

    const drawProdHeader = (posY: number) => {
      drawTableRow(
        prodCols.map((c) => ({ text: c.label, width: c.width, align: c.align })),
        posY,
        { bg: WATER_BLUE, color: "#FFFFFF", bold: true, height: 22, fontSize: 8.5 }
      );
      return posY + 22;
    };

    y = drawProdHeader(doc.y);
    report.productSummary.forEach((row, idx) => {
      if (y > doc.page.height - 70) {
        doc.addPage();
        drawHeader("Product-Wise Stock Position (cont.)");
        y = drawProdHeader(doc.y);
      }
      drawTableRow(
        [
          { text: row.productName, width: prodCols[0].width, align: "left" },
          { text: `${row.variantLabel} (${row.sku})`, width: prodCols[1].width, align: "left" },
          { text: fmtNum(row.chibhdaStock), width: prodCols[2].width, align: "right" },
          { text: fmtNum(row.rajkotStock), width: prodCols[3].width, align: "right" },
          { text: fmtNum(row.totalStock), width: prodCols[4].width, align: "right" },
        ],
        y,
        { bg: idx % 2 === 1 ? ALT_ROW_BG : "#FFFFFF", height: 19, fontSize: 8 }
      );
      y += 19;
    });

    // Date-wise Product Stock Position
    y += 18;
    if (y > doc.page.height - 110) {
      doc.addPage();
      drawHeader("Date-Wise Product Stock Position");
      y = doc.y;
    }

    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor(NAVY)
      .text("DATE-WISE PRODUCT STOCK POSITION", 40, y);
    y += 18;

    const dwCols = [
      { label: "Date", width: pageWidth * 0.13, align: "left" as const },
      { label: "Product", width: pageWidth * 0.3, align: "left" as const },
      { label: "Variant", width: pageWidth * 0.15, align: "left" as const },
      { label: "Chibhda Closing", width: pageWidth * 0.14, align: "right" as const },
      { label: "Rajkot Closing", width: pageWidth * 0.14, align: "right" as const },
      { label: "Combined Total", width: pageWidth * 0.14, align: "right" as const },
    ];

    const drawDwHeader = (posY: number) => {
      drawTableRow(
        dwCols.map((c) => ({ text: c.label, width: c.width, align: c.align })),
        posY,
        { bg: NAVY, color: "#FFFFFF", bold: true, height: 22, fontSize: 8 }
      );
      return posY + 22;
    };

    y = drawDwHeader(y);
    report.dateWiseStock.forEach((row, idx) => {
      if (y > doc.page.height - 65) {
        doc.addPage();
        drawHeader("Date-Wise Product Stock Position (cont.)");
        y = drawDwHeader(doc.y);
      }
      drawTableRow(
        [
          { text: row.dateLabel, width: dwCols[0].width, align: "left" },
          { text: row.productName, width: dwCols[1].width, align: "left" },
          { text: row.variantLabel, width: dwCols[2].width, align: "left" },
          { text: fmtNum(row.chibhdaClosing), width: dwCols[3].width, align: "right" },
          { text: fmtNum(row.rajkotClosing), width: dwCols[4].width, align: "right" },
          { text: fmtNum(row.combinedTotal), width: dwCols[5].width, align: "right" },
        ],
        y,
        { bg: idx % 2 === 1 ? ALT_ROW_BG : "#FFFFFF", height: 18, fontSize: 7.8 }
      );
      y += 18;
    });

    // ==================== PAGE 3+: DAILY STOCK CLOSING DETAILS ====================
    doc.addPage();
    drawHeader("Daily Stock Closing Details");

    doc
      .font("Helvetica-Bold")
      .fontSize(12)
      .fillColor(NAVY)
      .text("DAILY STOCK CLOSING DETAILS", 40, doc.y);
    doc.moveDown(0.4);

    const dcCols = [
      { label: "Date", width: pageWidth * 0.09, align: "left" as const },
      { label: "Location", width: pageWidth * 0.1, align: "left" as const },
      { label: "Product", width: pageWidth * 0.21, align: "left" as const },
      { label: "Variant", width: pageWidth * 0.1, align: "left" as const },
      { label: "Opening", width: pageWidth * 0.08, align: "right" as const },
      { label: "Prod.", width: pageWidth * 0.08, align: "right" as const },
      { label: "Tr. In", width: pageWidth * 0.08, align: "right" as const },
      { label: "Tr. Out", width: pageWidth * 0.08, align: "right" as const },
      { label: "Sales", width: pageWidth * 0.08, align: "right" as const },
      { label: "Closing", width: pageWidth * 0.1, align: "right" as const },
    ];

    const drawDcHeader = (posY: number) => {
      drawTableRow(
        dcCols.map((c) => ({ text: c.label, width: c.width, align: c.align })),
        posY,
        { bg: NAVY, color: "#FFFFFF", bold: true, height: 22, fontSize: 7.5 }
      );
      return posY + 22;
    };

    y = drawDcHeader(doc.y);
    report.dailyClosingDetails.forEach((row, idx) => {
      if (y > doc.page.height - 65) {
        doc.addPage();
        drawHeader("Daily Stock Closing Details (cont.)");
        y = drawDcHeader(doc.y);
      }
      drawTableRow(
        [
          { text: row.dateLabel, width: dcCols[0].width, align: "left" },
          { text: row.locationCode === "CHIBHDA" ? "Chibhda" : "Rajkot", width: dcCols[1].width, align: "left" },
          { text: row.productName, width: dcCols[2].width, align: "left" },
          { text: row.variantLabel, width: dcCols[3].width, align: "left" },
          { text: fmtNum(row.openingCartons), width: dcCols[4].width, align: "right" },
          { text: fmtNum(row.productionCartons), width: dcCols[5].width, align: "right" },
          { text: fmtNum(row.transferInCartons), width: dcCols[6].width, align: "right" },
          { text: fmtNum(row.transferOutCartons), width: dcCols[7].width, align: "right" },
          { text: fmtNum(row.salesCartons), width: dcCols[8].width, align: "right" },
          { text: fmtNum(row.closingCartons), width: dcCols[9].width, align: "right" },
        ],
        y,
        { bg: idx % 2 === 1 ? ALT_ROW_BG : "#FFFFFF", height: 18, fontSize: 7.3 }
      );
      y += 18;
    });

    // Add Page Numbers & Footer to all pages
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      const footerY = doc.page.height - 32;
      doc
        .moveTo(40, footerY - 6)
        .lineTo(40 + pageWidth, footerY - 6)
        .lineWidth(0.5)
        .strokeColor(BORDER_COLOR)
        .stroke();

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor(MUTED)
        .text("Bistar Beverages Pvt. Ltd. — Official Management Report", 40, footerY, {
          width: pageWidth / 2,
          align: "left",
        });

      doc.text(`Page ${i + 1} of ${range.count}`, 40 + pageWidth / 2, footerY, {
        width: pageWidth / 2,
        align: "right",
      });
    }

    doc.end();
  });
}

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sp = req.nextUrl.searchParams;
    const month = Number(sp.get("month") || "1");
    const year = Number(sp.get("year") || "2027");
    const reportTill = (sp.get("reportTill") || "latest") as ReportTillMode;
    const format = sp.get("format") || "json";

    if (!["latest", "today", "full"].includes(reportTill)) {
      return NextResponse.json({ error: "Invalid reportTill option." }, { status: 400 });
    }

    const result = await buildMonthlyStockReport(month, year, reportTill);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 404 });
    }

    if (format === "pdf") {
      const pdfBuffer = await generatePdfBuffer(result.data);
      const filename = `Bistar-Monthly-Stock-Report-${result.data.monthName}-${result.data.year}.pdf`;
      return new NextResponse(new Uint8Array(pdfBuffer), {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${filename}"`,
          "Cache-Control": "no-store",
        },
      });
    }

    return NextResponse.json({ ok: true, data: result.data });
  } catch (err) {
    console.error("[MONTHLY_STOCK_REPORT]", err);
    return NextResponse.json(
      { error: "Failed to generate Monthly Stock Report." },
      { status: 500 }
    );
  }
}
