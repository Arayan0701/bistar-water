"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DailyClosingPanel from "../daily-closing-panel";

function todayLocal() {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export default function DailyClosingPage() {
    const router = useRouter();
    const [date, setDate] = useState(todayLocal);
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                `/api/admin/production/dashboard?date=${date}`,
                { cache: "no-store" }
            );
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || result.error || "Unable to load Daily Closing.");
            }

            setData(result);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setLoading(false);
        }
    }, [date]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    async function handleSignOut() {
        try {
            const response = await fetch("/api/admin/auth", {
                method: "DELETE",
                credentials: "include",
            });
            if (!response.ok) {
                const result = await response.json().catch(() => ({}));
                throw new Error(result.message || result.error || "Unable to sign out.");
            }
            router.replace("/admin/login");
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Sign out failed.");
        }
    }

    return (
        <main className="min-h-screen bg-paper-2 text-ink">
            <header className="border-b border-ink/10 bg-paper">
                <div className="container-page flex flex-wrap items-center justify-between gap-4 py-5">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-bistar">Bistar Beverages</p>
                        <h1 className="mt-1 font-serif text-2xl sm:text-3xl">Daily Closing</h1>
                        <p className="mt-1 text-sm text-muted">Daily stock entry and closing history</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link href="/admin/production" className="rounded-full border border-ink/15 px-4 py-2 text-sm">
                            Dashboard
                        </Link>
                        <Link href="/admin/reports/monthly-stock" className="rounded-full border border-ink/15 px-4 py-2 text-sm hover:border-bistar hover:text-bistar">
                            Monthly Stock Report
                        </Link>
                        <button type="button" onClick={loadData} disabled={loading} className="rounded-full bg-ink px-4 py-2 text-sm text-white disabled:opacity-50">
                            {loading ? "Refreshing..." : "Refresh"}
                        </button>
                        <button type="button" onClick={handleSignOut} className="rounded-full bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700">
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            <div className="container-page py-8">
                <section className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold">Daily Operations</h2>
                        <p className="mt-1 text-sm text-muted">Enter product-wise opening, production, sales and closing quantities.</p>
                    </div>
                    <label className="flex items-center gap-3 text-sm">
                        <span className="text-muted">Closing date</span>
                        <input type="date" value={date} max={todayLocal()} onChange={(event) => setDate(event.target.value)} className="rounded-xl border border-ink/15 bg-paper px-3 py-2" />
                    </label>
                </section>

                {error && <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

                {loading && !data && <div className="rounded-2xl border border-ink/10 bg-paper p-10 text-center text-muted">Loading Daily Closing...</div>}

                {data && (
                    <DailyClosingPanel
                        data={data}
                        date={date}
                        onComplete={loadData}
                    />
                )}
            </div>
        </main>
    );
}
