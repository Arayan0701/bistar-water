"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileDown, FileSpreadsheet, Loader2 } from "lucide-react";

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

type ReportTill = "latest" | "today" | "full";

type PreviewData = {
  month: number;
  year: number;
  monthName: string;
  periodStartIso: string;
  cutoffDateIso: string | null;
  missingDates: string[];
  summary: {
    chibhdaProduction: number;
    rajkotProduction: number;
    grandTotalProduction: number;
    chibhdaSales: number;
    rajkotSales: number;
    grandTotalSales: number;
  };
};

export default function MonthlyStockReportPage() {
  const [month, setMonth] = useState<number>(1);
  const [year, setYear] = useState<number>(2027);
  const [reportTill, setReportTill] = useState<ReportTill>("latest");

  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const loadPreview = useCallback(async () => {
    setLoadingPreview(true);
    setError("");
    try {
      const params = new URLSearchParams({
        month: String(month),
        year: String(year),
        reportTill,
        format: "json",
      });
      const res = await fetch(`/api/admin/reports/monthly-stock/?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setPreview(null);
        setError(json?.error || "Unable to load report preview.");
        return;
      }
      setPreview(json.data);
    } catch {
      setPreview(null);
      setError("Failed to fetch report data.");
    } finally {
      setLoadingPreview(false);
    }
  }, [month, year, reportTill]);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  async function handleGeneratePdf() {
    setDownloading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        month: String(month),
        year: String(year),
        reportTill,
        format: "pdf",
      });
      const res = await fetch(`/api/admin/reports/monthly-stock/?${params.toString()}`);
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json?.error || "Failed to generate PDF.");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      const monthName = MONTHS.find((m) => m.value === month)?.label || "Month";
      a.href = url;
      a.download = `Bistar-Monthly-Stock-Report-${monthName}-${year}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("PDF download failed.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="min-h-screen bg-paper-2 text-ink">
      <header className="border-b border-ink/10 bg-paper">
        <div className="container-page flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-bistar">Bistar Beverages</p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl">Monthly Stock Report</h1>
            <p className="mt-1 text-sm text-muted">
              Official monthly production, sales, and daily closing PDF report
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/admin/production"
              className="rounded-full border border-ink/15 px-4 py-2 text-sm hover:border-ink/30"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/production/daily-closing"
              className="rounded-full border border-ink/15 px-4 py-2 text-sm hover:border-ink/30"
            >
              Daily Closing
            </Link>
          </div>
        </div>
      </header>

      <div className="container-page py-8">
        {/* Filters */}
        <section className="rounded-2xl border border-ink/10 bg-paper p-6 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <FileSpreadsheet className="h-4 w-4 text-bistar" />
            <span>Report Filters</span>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-xs font-medium uppercase tracking-wider text-muted">
                Month
              </span>
              <select
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
                className="rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-sm text-ink"
              >
                {MONTHS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-xs font-medium uppercase tracking-wider text-muted">
                Year
              </span>
              <select
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                className="rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-sm text-ink"
              >
                {[2025, 2026, 2027, 2028].map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm">
              <span className="text-xs font-medium uppercase tracking-wider text-muted">
                Report Till
              </span>
              <select
                value={reportTill}
                onChange={(e) => setReportTill(e.target.value as ReportTill)}
                className="rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-sm text-ink"
              >
                <option value="latest">Latest Finalized Entry</option>
                <option value="today">Today</option>
                <option value="full">Full Month</option>
              </select>
            </label>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleGeneratePdf}
                disabled={downloading || loadingPreview || !preview}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-bistar px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {downloading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating PDF…
                  </>
                ) : (
                  <>
                    <FileDown className="h-4 w-4" />
                    Generate PDF
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="mt-6 rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loadingPreview && (
          <div className="mt-6 rounded-2xl border border-ink/10 bg-paper p-8 text-center text-sm text-muted">
            Checking finalized Daily Closing records…
          </div>
        )}

        {preview && !loadingPreview && (
          <section className="mt-6 rounded-2xl border border-ink/10 bg-paper p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/10 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-bistar">
                  Reporting Period Preview
                </p>
                <h2 className="mt-1 font-serif text-xl text-ink">
                  {preview.monthName} {preview.year}
                </h2>
              </div>
              <div className="text-sm text-ink-soft">
                <span>
                  Period: <strong>{preview.periodStartIso}</strong> to{" "}
                  <strong>{preview.cutoffDateIso ?? "—"}</strong>
                </span>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-paper-2 p-4">
                <p className="text-xs uppercase tracking-wider text-muted">Chibhda Production</p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {preview.summary.chibhdaProduction.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="rounded-xl bg-paper-2 p-4">
                <p className="text-xs uppercase tracking-wider text-muted">Rajkot Production</p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {preview.summary.rajkotProduction.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="rounded-xl bg-paper-2 p-4">
                <p className="text-xs uppercase tracking-wider text-muted">Grand Total Sales</p>
                <p className="mt-1 text-2xl font-semibold text-bistar">
                  {preview.summary.grandTotalSales.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            {preview.missingDates.length > 0 && (
              <p className="mt-4 text-xs text-amber-700">
                Note: {preview.missingDates.length} date(s) in {preview.monthName} {preview.year}{" "}
                have incomplete or missing Daily Closing entries.
              </p>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
