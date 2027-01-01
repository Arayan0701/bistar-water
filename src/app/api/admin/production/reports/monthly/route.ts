
import { NextRequest, NextResponse } from "next/server";
import PDFDocument from "pdfkit";
import { PassThrough } from "stream";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MONTH_NAMES = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
];

type ReportRow = {
    location: string;
    date: string;
    product: string;
    sku: string;
    opening: number;
    production: number;
    transferIn: number;
    transferOut: number;
    sales: number;
    closing: number;
};

function formatDate(date: Date) {
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function number(value: number) {
    return value.toLocaleString("en-IN");
}

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (user.role !== "ADMIN") {
            return NextResponse.json(
                { success: false, message: "Main Admin access required." },
                { status: 403 }
            );
        }

        const monthValue = request.nextUrl.searchParams.get("month");
        const yearValue = request.nextUrl.searchParams.get("year");

        if (!monthValue || !yearValue) {
            return NextResponse.json(
                { success: false, message: "Month and year are required." },
                { status: 400 }
            );
        }

        const month = Number(monthValue);
        const year = Number(yearValue);

        if (
            !Number.isInteger(month) ||
            month < 1 ||
            month > 12 ||
            !Number.isInteger(year) ||
            year < 2020 ||
            year > 2100
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid month or year." },
                { status: 400 }
            );
        }

        const startDate = new Date(Date.UTC(year, month - 1, 1));
        const endDate = new Date(Date.UTC(year, month, 1));

        const closings = await prisma.dailyClosing.findMany({
            where: {
                isFinalized: true,
                closingDate: {
                    gte: startDate,
                    lt: endDate,
                },
                location: {
                    code: {
                        in: ["CHIBHDA", "RAJKOT"],
                    },
                },
            },
            include: {
                location: true,
                variant: {
                    include: {
                        product: true,
                    },
                },
            },
            orderBy: [
                { closingDate: "asc" },
                { location: { code: "asc" } },
                { variant: { product: { name: "asc" } } },
                { variant: { sku: "asc" } },
            ],
        });

        if (closings.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "No finalized Daily Closing entries found for this month.",
                },
                { status: 404 }
            );
        }

        const locations = [
            { code: "CHIBHDA", name: "Chibhda Factory" },
            { code: "RAJKOT", name: "Rajkot HQ" },
        ];

        const rows: ReportRow[] = closings.map((entry) => ({
            location: entry.location.name,
            date: formatDate(entry.closingDate),
            product: entry.variant.product.name,
            sku: entry.variant.sku,
            opening: entry.openingCartons,
            production: entry.productionCartons,
            transferIn: entry.transferInCartons,
            transferOut: entry.transferOutCartons,
            sales: entry.salesCartons,
            closing: entry.closingCartons,
        }));

        const doc = new PDFDocument({
            size: "A4",
            layout: "landscape",
            margins: {
                top: 42,
                bottom: 42,
                left: 35,
                right: 35,
            },
            bufferPages: true,
            info: {
                Title: `Bistar Monthly Report - ${MONTH_NAMES[month - 1]} ${year}`,
                Author: "Bistar Water",
                Subject: "Monthly Daily Closing Report",
            },
        });

        const stream = new PassThrough();
        const chunks: Buffer[] = [];

        stream.on("data", (chunk: Buffer) => chunks.push(chunk));

        const pdfFinished = new Promise<Buffer>((resolve, reject) => {
            stream.on("end", () => resolve(Buffer.concat(chunks)));
            stream.on("error", reject);
            doc.on("error", reject);
        });

        doc.pipe(stream);

        const pageWidth =
            doc.page.width - doc.page.margins.left - doc.page.margins.right;

        const pageBottom = () =>
            doc.page.height - doc.page.margins.bottom;

        function heading(title: string, subtitle?: string) {
            doc
                .font("Helvetica-Bold")
                .fontSize(19)
                .fillColor("#171717")
                .text("BISTAR WATER", { align: "center" });

            doc
                .font("Helvetica-Bold")
                .fontSize(14)
                .fillColor("#D63384")
                .text(title, { align: "center" });

            if (subtitle) {
                doc
                    .font("Helvetica")
                    .fontSize(9)
                    .fillColor("#555555")
                    .text(subtitle, { align: "center" });
            }

            doc.moveDown(1);
            doc
                .moveTo(doc.page.margins.left, doc.y)
                .lineTo(doc.page.width - doc.page.margins.right, doc.y)
                .strokeColor("#E4A0BF")
                .stroke();

            doc.moveDown(1);
        }

        function sectionTitle(title: string) {
            doc
                .font("Helvetica-Bold")
                .fontSize(12)
                .fillColor("#171717")
                .text(title);

            doc.moveDown(0.5);
        }

        function drawTable(
            headers: string[],
            data: (string | number)[][],
            widths: number[]
        ) {
            const x = doc.page.margins.left;
            const rowHeight = 23;

            function drawHeader() {
                let currentX = x;
                const y = doc.y;

                doc.save();
                doc.rect(x, y, pageWidth, rowHeight)
                    .fill("#FCE7F1");

                headers.forEach((header, index) => {
                    doc
                        .font("Helvetica-Bold")
                        .fontSize(8)
                        .fillColor("#171717")
                        .text(
                            header,
                            currentX + 4,
                            y + 7,
                            {
                                width: widths[index] - 8,
                                height: rowHeight,
                                lineBreak: false,
                            }
                        );

                    currentX += widths[index];
                });

                doc.restore();
                doc.y = y + rowHeight;
            }

            function drawRow(row: (string | number)[]) {
                if (doc.y + rowHeight > pageBottom()) {
                    doc.addPage();
                    drawHeader();
                }

                let currentX = x;
                const y = doc.y;

                row.forEach((value, index) => {
                    doc
                        .font("Helvetica")
                        .fontSize(7)
                        .fillColor("#333333")
                        .text(
                            String(value),
                            currentX + 4,
                            y + 7,
                            {
                                width: widths[index] - 8,
                                height: rowHeight,
                                lineBreak: false,
                            }
                        );

                    currentX += widths[index];
                });

                doc
                    .moveTo(x, y + rowHeight)
                    .lineTo(x + pageWidth, y + rowHeight)
                    .strokeColor("#E5E5E5")
                    .stroke();

                doc.y = y + rowHeight;
            }

            drawHeader();
            data.forEach(drawRow);
            doc.moveDown(1);
        }

        // PAGE 1: Monthly summary.
        heading(
            "MONTHLY PRODUCTION & STOCK REPORT",
            `${MONTH_NAMES[month - 1]} ${year} | Finalized entries only`
        );

        sectionTitle("Location-wise Summary");

        const summaryRows = locations.map((location) => {
            const locationRows = rows.filter(
                (row) => row.location === location.name
            );

            const sum = (key: keyof ReportRow) =>
                locationRows.reduce(
                    (total, row) => total + (row[key] as number),
                    0
                );

            return [
                location.name,
                locationRows.length,
                number(sum("production")),
                number(sum("sales")),
                number(sum("transferIn")),
                number(sum("transferOut")),
            ];
        });

        drawTable(
            [
                "Location",
                "Entries",
                "Production",
                "Sales",
                "Transfer In",
                "Transfer Out",
            ],
            summaryRows,
            [180, 70, 105, 90, 100, 100]
        );

        sectionTitle("Product-wise Closing Stock");

        const productMap = new Map<
            string,
            { product: string; sku: string; chibhda: number; rajkot: number }
        >();

        for (const row of rows) {
            const key = row.sku;

            const existing = productMap.get(key) || {
                product: row.product,
                sku: row.sku,
                chibhda: 0,
                rajkot: 0,
            };

            // Keep the last finalized closing for each location and SKU.
            if (row.location === "Chibhda Factory") {
                existing.chibhda = row.closing;
            } else if (row.location === "Rajkot HQ") {
                existing.rajkot = row.closing;
            }

            productMap.set(key, existing);
        }

        drawTable(
            ["Product", "SKU", "Chibhda Closing", "Rajkot Closing", "Total"],
            Array.from(productMap.values()).map((item) => [
                item.product,
                item.sku,
                number(item.chibhda),
                number(item.rajkot),
                number(item.chibhda + item.rajkot),
            ]),
            [190, 130, 130, 130, 80]
        );

        // PAGE 2 onwards: Detailed entries grouped by location.
        for (const location of locations) {
            const locationRows = rows.filter(
                (row) => row.location === location.name
            );

            if (locationRows.length === 0) continue;

            doc.addPage();

            heading(
                `${location.name.toUpperCase()} — DATE-WISE DETAILS`,
                `${MONTH_NAMES[month - 1]} ${year}`
            );

            const grouped = new Map<string, ReportRow[]>();

            for (const row of locationRows) {
                const existing = grouped.get(row.date) || [];
                existing.push(row);
                grouped.set(row.date, existing);
            }

            for (const [date, dateRows] of grouped) {
                if (doc.y + 65 > pageBottom()) {
                    doc.addPage();
                    heading(
                        `${location.name.toUpperCase()} — CONTINUED`,
                        `${MONTH_NAMES[month - 1]} ${year}`
                    );
                }

                sectionTitle(`Date: ${date}`);

                drawTable(
                    [
                        "Product",
                        "SKU",
                        "Opening",
                        "Production",
                        "In",
                        "Out",
                        "Sales",
                        "Closing",
                    ],
                    dateRows.map((row) => [
                        row.product,
                        row.sku,
                        number(row.opening),
                        number(row.production),
                        number(row.transferIn),
                        number(row.transferOut),
                        number(row.sales),
                        number(row.closing),
                    ]),
                    [150, 100, 75, 85, 55, 55, 65, 75]
                );
            }
        }

        // Add page numbers to every page.
        const range = doc.bufferedPageRange();

        for (let index = 0; index < range.count; index++) {
            doc.switchToPage(range.start + index);

            doc
                .font("Helvetica")
                .fontSize(8)
                .fillColor("#777777")
                .text(
                    `Bistar Water | ${MONTH_NAMES[month - 1]} ${year} | Page ${index + 1} of ${range.count}`,
                    doc.page.margins.left,
                    doc.page.height - 25,
                    {
                        width: pageWidth,
                        align: "center",
                        lineBreak: false,
                    }
                );
        }

        doc.end();

        const pdfBuffer = await pdfFinished;

        return new NextResponse(new Uint8Array(pdfBuffer), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="Bistar-Monthly-Report-${year}-${String(month).padStart(2, "0")}.pdf"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        console.error("Monthly PDF report error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to generate monthly PDF report.",
            },
            { status: 500 }
        );
    }
}
