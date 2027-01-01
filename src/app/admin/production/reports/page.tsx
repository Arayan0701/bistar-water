
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const MONTHS = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December",
];

export default function MonthlyReportsPage() {
    const router = useRouter();

    const now = new Date();

    const [month, setMonth] = useState(String(now.getMonth() + 1));
    const [year, setYear] = useState(String(now.getFullYear()));
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState<"success" | "error" | "">("");

    async function downloadReport() {
        setLoading(true);
        setMessage("");
        setMessageType("");

        try {
            const response = await fetch(
                `/api/admin/production/reports/monthly?month=${month}&year=${year}`,
                {
                    method: "GET",
                    cache: "no-store",
                }
            );

            if (!response.ok) {
                let errorMessage = "Unable to generate PDF report.";

                try {
                    const result = await response.json();
                    errorMessage = result.message || errorMessage;
                } catch {
                    // Keep the default message.
                }

                throw new Error(errorMessage);
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = `Bistar-Monthly-Report-${year}-${month.padStart(2, "0")}.pdf`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(url);

            setMessage("Your monthly PDF report has been downloaded.");
            setMessageType("success");
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="min-h-screen bg-paper-2 px-4 py-8 text-ink sm:px-6 lg:px-10">
            <div className="mx-auto max-w-4xl">
                <button
                    type="button"
                    onClick={() => router.push("/admin")}
                    className="mb-6 text-sm font-medium text-muted transition hover:text-rewake"
                >
                    ← Back to Admin Dashboard
                </button>

                <div className="overflow-hidden rounded-3xl border border-ink/10 bg-paper shadow-sm">
                    <div className="border-b border-ink/10 bg-pink-50 px-6 py-8 sm:px-9">
                        <p className="text-xs font-bold uppercase tracking-[0.25em] text-rewake">
                            Bistar Water · Admin
                        </p>

                        <h1 className="mt-3 font-serif text-3xl sm:text-4xl">
                            Monthly PDF Reports
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                            Download a complete monthly report of finalized
                            production, transfers, sales and closing stock
                            from Chibhda Factory and Rajkot HQ.
                        </p>
                    </div>

                    <div className="space-y-7 p-6 sm:p-9">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <label className="block text-sm font-semibold">
                                Select Month

                                <select
                                    value={month}
                                    onChange={(event) => setMonth(event.target.value)}
                                    className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 font-normal outline-none focus:border-rewake"
                                >
                                    {MONTHS.map((name, index) => (
                                        <option
                                            key={name}
                                            value={String(index + 1)}
                                        >
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="block text-sm font-semibold">
                                Select Year

                                <select
                                    value={year}
                                    onChange={(event) => setYear(event.target.value)}
                                    className="mt-2 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 font-normal outline-none focus:border-rewake"
                                >
                                    {Array.from(
                                        { length: 7 },
                                        (_, index) => now.getFullYear() - 3 + index
                                    ).map((value) => (
                                        <option key={value} value={String(value)}>
                                            {value}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>

                        <div className="rounded-2xl border border-ink/10 bg-paper-2 p-5">
                            <h2 className="font-serif text-lg">
                                Report includes
                            </h2>

                            <ul className="mt-4 space-y-3 text-sm text-muted">
                                {[
                                    "Chibhda and Rajkot monthly summary",
                                    "Production and sales totals",
                                    "Transfer In and Transfer Out totals",
                                    "Product-wise closing stock",
                                    "Date-wise opening and closing entries",
                                    "Finalized records only",
                                ].map((item) => (
                                    <li key={item} className="flex gap-3">
                                        <span className="font-bold text-rewake">✓</span>
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {message && (
                            <div
                                role="status"
                                className={`rounded-xl border px-4 py-3 text-sm ${messageType === "success"
                                        ? "border-green-200 bg-green-50 text-green-800"
                                        : "border-red-200 bg-red-50 text-red-700"
                                    }`}
                            >
                                {message}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={downloadReport}
                            disabled={loading}
                            className="magnetic btn-pink focus-ring flex w-full items-center justify-center gap-3 !py-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                    Generating PDF...
                                </>
                            ) : (
                                <>
                                    <span>↓</span>
                                    Download Monthly PDF Report
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </main>
    );
}
