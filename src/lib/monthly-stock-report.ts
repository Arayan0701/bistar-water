
import { prisma } from "@/lib/prisma";

export type ReportTillMode = "latest" | "today" | "full";

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export interface MonthlySummary {
  chibhdaProduction: number;
  rajkotProduction: number;
  grandTotalProduction: number;
  chibhdaSales: number;
  rajkotSales: number;
  grandTotalSales: number;
}

export interface ProductStockRow {
  productName: string;
  variantLabel: string;
  sku: string;
  chibhdaStock: number | null;
  rajkotStock: number | null;
  totalStock: number | null;
}

export interface DateWiseStockRow {
  dateIso: string;
  dateLabel: string;
  productName: string;
  variantLabel: string;
  chibhdaClosing: number | null;
  rajkotClosing: number | null;
  combinedTotal: number | null;
}

export interface DailyClosingDetailRow {
  dateIso: string;
  dateLabel: string;
  locationCode: string;
  locationName: string;
  productName: string;
  variantLabel: string;
  openingCartons: number;
  productionCartons: number;
  transferInCartons: number;
  transferOutCartons: number;
  salesCartons: number;
  closingCartons: number;
}

export interface MonthlyStockReportData {
  month: number;
  year: number;
  monthName: string;
  reportTill: ReportTillMode;
  periodStartIso: string;
  cutoffDateIso: string | null;
  generatedAtIso: string;
  missingDates: string[];
  summary: MonthlySummary;
  productSummary: ProductStockRow[];
  dateWiseStock: DateWiseStockRow[];
  dailyClosingDetails: DailyClosingDetailRow[];
}

function toIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function formatShortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00.000Z`);

  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

export async function buildMonthlyStockReport(
  month: number,
  year: number,
  reportTill: ReportTillMode
): Promise<
  | { ok: true; data: MonthlyStockReportData }
  | { ok: false; error: string }
> {
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    return {
      ok: false,
      error: "Invalid month. Select 1 to 12.",
    };
  }

  if (!Number.isInteger(year) || year < 2020 || year > 2100) {
    return {
      ok: false,
      error: "Invalid year.",
    };
  }

  const monthStart = new Date(Date.UTC(year, month - 1, 1));
  const monthEnd = new Date(Date.UTC(year, month, 0));
  const nextMonthStart = new Date(Date.UTC(year, month, 1));

  const now = new Date();

  const todayUtc = new Date(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    )
  );

  const [locations, variants, closings] = await Promise.all([
    prisma.location.findMany({
      where: {
        isActive: true,
        code: {
          in: ["CHIBHDA", "RAJKOT"],
        },
      },
      select: {
        id: true,
        code: true,
        name: true,
      },
    }),

    prisma.productVariant.findMany({
      where: {
        isActive: true,
        product: {
          isActive: true,
        },
      },
      select: {
        id: true,
        sku: true,
        bottleSize: true,
        product: {
          select: {
            name: true,
          },
        },
      },
      orderBy: [
        {
          product: {
            name: "asc",
          },
        },
        {
          sku: "asc",
        },
      ],
    }),

    prisma.dailyClosing.findMany({
      where: {
        closingDate: {
          gte: monthStart,
          lt: nextMonthStart,
        },
        isFinalized: true,
      },
      select: {
        id: true,
        locationId: true,
        variantId: true,
        closingDate: true,
        openingCartons: true,
        productionCartons: true,
        transferInCartons: true,
        transferOutCartons: true,
        salesCartons: true,
        closingCartons: true,

        location: {
          select: {
            code: true,
            name: true,
          },
        },

        variant: {
          select: {
            id: true,
            sku: true,
            bottleSize: true,
            product: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        {
          closingDate: "asc",
        },
        {
          locationId: "asc",
        },
        {
          variantId: "asc",
        },
      ],
    }),
  ]);

  if (closings.length === 0) {
    return {
      ok: false,
      error: `No finalized Daily Closing records found for ${MONTH_NAMES[month - 1]} ${year}.`,
    };
  }

  const chibhdaLoc = locations.find(
    (l) => l.code === "CHIBHDA"
  );

  const rajkotLoc = locations.find(
    (l) => l.code === "RAJKOT"
  );

  const requiredVariantIds = new Set(
    variants.map((v) => v.id)
  );

  // Group closings by date -> location -> variantId

  const byDate = new Map<
    string,
    Map<string, Set<string>>
  >();

  for (const c of closings) {
    const iso = toIsoDate(c.closingDate);

    if (!byDate.has(iso)) {
      byDate.set(iso, new Map());
    }

    const locMap = byDate.get(iso)!;

    if (!locMap.has(c.location.code)) {
      locMap.set(c.location.code, new Set());
    }

    locMap.get(c.location.code)!.add(c.variantId);
  }

  const isDateComplete = (iso: string): boolean => {
    if (requiredVariantIds.size === 0) return false;

    const locMap = byDate.get(iso);

    if (!locMap) return false;

    const chibhdaSet = locMap.get("CHIBHDA");
    const rajkotSet = locMap.get("RAJKOT");

    if (!chibhdaSet || !rajkotSet) return false;

    for (const vid of requiredVariantIds) {
      if (
        !chibhdaSet.has(vid) ||
        !rajkotSet.has(vid)
      ) {
        return false;
      }
    }

    return true;
  };

  let cutoffIso: string | null = null;

  if (reportTill === "latest") {
    const completeDates = Array.from(byDate.keys())
      .filter(
        (iso) =>
          iso <= toIsoDate(todayUtc) &&
          isDateComplete(iso)
      )
      .sort();

    if (completeDates.length === 0) {
      return {
        ok: false,
        error: `No complete finalized reporting date found for ${MONTH_NAMES[month - 1]} ${year} (both Chibhda and Rajkot must have all active variants finalized).`,
      };
    }

    cutoffIso = completeDates[completeDates.length - 1];

  } else if (reportTill === "today") {
    const todayIso = toIsoDate(todayUtc);
    const monthStartIso = toIsoDate(monthStart);

    if (todayIso < monthStartIso) {
      return {
        ok: false,
        error: `${MONTH_NAMES[month - 1]} ${year} is in the future.`,
      };
    }

    const monthEndIso = toIsoDate(monthEnd);

    cutoffIso =
      todayIso <= monthEndIso
        ? todayIso
        : monthEndIso;

  } else {
    cutoffIso = toIsoDate(monthEnd);
  }

  const filteredClosings = closings.filter(
    (c) => toIsoDate(c.closingDate) <= cutoffIso!
  );

  if (filteredClosings.length === 0) {
    return {
      ok: false,
      error: `No finalized records found up to ${cutoffIso}.`,
    };
  }

  // Monthly Summary

  let chibhdaProduction = 0;
  let rajkotProduction = 0;
  let chibhdaSales = 0;
  let rajkotSales = 0;

  for (const c of filteredClosings) {
    if (c.location.code === "CHIBHDA") {
      chibhdaProduction += c.productionCartons;
      chibhdaSales += c.salesCartons;
    }

    if (c.location.code === "RAJKOT") {
      rajkotProduction += c.productionCartons;
      rajkotSales += c.salesCartons;
    }
  }

  // Latest stock position per variant and location

  const latestByVariantLoc = new Map<string, number>();

  for (const c of filteredClosings) {
    latestByVariantLoc.set(
      `${c.variantId}:${c.location.code}`,
      c.closingCartons
    );
  }

  // Product Summary

  const productSummary: ProductStockRow[] = variants.map((v) => {
    const chibhdaStock = chibhdaLoc
      ? latestByVariantLoc.get(`${v.id}:CHIBHDA`) ?? null
      : null;

    const rajkotStock = rajkotLoc
      ? latestByVariantLoc.get(`${v.id}:RAJKOT`) ?? null
      : null;

    const totalStock =
      chibhdaStock !== null || rajkotStock !== null
        ? (chibhdaStock ?? 0) + (rajkotStock ?? 0)
        : null;

    return {
      productName: v.product.name,
      variantLabel: v.bottleSize || v.sku,
      sku: v.sku,
      chibhdaStock,
      rajkotStock,
      totalStock,
    };
  });

  // Date-wise Stock

  const dateVariantMap = new Map<
    string,
    {
      dateIso: string;
      productName: string;
      variantLabel: string;
      chibhdaClosing: number | null;
      rajkotClosing: number | null;
    }
  >();

  for (const c of filteredClosings) {
    const dateIso = toIsoDate(c.closingDate);
    const key = `${dateIso}:${c.variantId}`;

    if (!dateVariantMap.has(key)) {
      dateVariantMap.set(key, {
        dateIso,
        productName: c.variant.product.name,
        variantLabel: c.variant.bottleSize || c.variant.sku,
        chibhdaClosing: null,
        rajkotClosing: null,
      });
    }

    const row = dateVariantMap.get(key)!;

    if (c.location.code === "CHIBHDA") {
      row.chibhdaClosing = c.closingCartons;
    }

    if (c.location.code === "RAJKOT") {
      row.rajkotClosing = c.closingCartons;
    }
  }

  const dateWiseStock: DateWiseStockRow[] =
    Array.from(dateVariantMap.values()).map((r) => ({
      dateIso: r.dateIso,
      dateLabel: formatShortDate(r.dateIso),
      productName: r.productName,
      variantLabel: r.variantLabel,
      chibhdaClosing: r.chibhdaClosing,
      rajkotClosing: r.rajkotClosing,
      combinedTotal:
        r.chibhdaClosing !== null ||
          r.rajkotClosing !== null
          ? (r.chibhdaClosing ?? 0) +
          (r.rajkotClosing ?? 0)
          : null,
    }));

  // Daily Closing Details

  const dailyClosingDetails: DailyClosingDetailRow[] =
    filteredClosings.map((c) => {
      const dateIso = toIsoDate(c.closingDate);

      return {
        dateIso,
        dateLabel: formatShortDate(dateIso),
        locationCode: c.location.code,
        locationName: c.location.name,
        productName: c.variant.product.name,
        variantLabel: c.variant.bottleSize || c.variant.sku,
        openingCartons: c.openingCartons,
        productionCartons: c.productionCartons,
        transferInCartons: c.transferInCartons,
        transferOutCartons: c.transferOutCartons,
        salesCartons: c.salesCartons,
        closingCartons: c.closingCartons,
      };
    });

  // Missing Dates Check

  const missingDates: string[] = [];

  if (reportTill === "full") {
    const daysInMonth = monthEnd.getUTCDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const iso = toIsoDate(
        new Date(Date.UTC(year, month - 1, day))
      );

      if (!isDateComplete(iso)) {
        missingDates.push(iso);
      }
    }
  }

  return {
    ok: true,
    data: {
      month,
      year,
      monthName: MONTH_NAMES[month - 1],
      reportTill,
      periodStartIso: toIsoDate(monthStart),
      cutoffDateIso: cutoffIso,
      generatedAtIso: new Date().toISOString().slice(0, 10),
      missingDates,

      summary: {
        chibhdaProduction,
        rajkotProduction,
        grandTotalProduction:
          chibhdaProduction + rajkotProduction,
        chibhdaSales,
        rajkotSales,
        grandTotalSales:
          chibhdaSales + rajkotSales,
      },

      productSummary,
      dateWiseStock,
      dailyClosingDetails,
    },
  };
}
