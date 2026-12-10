
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type DashboardData = {
    user?: { name?: string; role?: string };
    selectedDate?: string;

    summary?: {
        totalOpeningStockCartons?: number;
        totalProductionCartons?: number;
        totalSalesCartons?: number;
        totalClosingStockCartons?: number;
    };

    locations?: Array<{
        id: string;
        code: string;
        name: string;
        currentStockCartons: number;
        productionCartons: number;
        salesCartons: number;
        finalizedProducts: number;
        finalizedClosingCartons: number;
    }>;
    products?: Array<any>;
    productionEntries?: Array<any>;
    salesEntries?: Array<any>;
};

function todayLocal() {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000)
        .toISOString()
        .slice(0, 10);
}

function number(value: unknown) {
    return Number(value ?? 0).toLocaleString("en-IN");
}

function displayDate(value?: string) {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("en-IN");
}

function getProductName(item: any) {
    return item?.variant?.product?.name ||
        item?.productName ||
        item?.product?.name ||
        item?.variant?.name ||
        "Product";
}

function getLocationName(item: any) {
    return item?.location?.name ||
        item?.fromLocation?.name ||
        item?.locationName ||
        "—";
}

function MetricCard({
    title,
    value,
    description,
}: {
    title: string;
    value: number;
    description: string;
}) {
    return (
        <div className="rounded-2xl border border-ink/10 bg-paper p-5">
            <p className="text-sm text-muted">{title}</p>
            <p className="mt-3 text-3xl font-semibold tracking-tight">
                {number(value)}
            </p>
            <p className="mt-2 text-xs text-muted">{description}</p>
        </div>
    );
}

export default function ProductionDashboardPage() {
    const router = useRouter();
    const [date, setDate] = useState(todayLocal);
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Entry form states
    const [entryType, setEntryType] = useState<"PRODUCTION" | "SALES">("PRODUCTION");
    const [formLocation, setFormLocation] = useState("CHIBHDA");
    const [variantId, setVariantId] = useState("");
    const [quantityCartons, setQuantityCartons] = useState("");
    const [entryDate, setEntryDate] = useState(todayLocal);
    const [customerName, setCustomerName] = useState("");
    const [invoiceNumber, setInvoiceNumber] = useState("");
    const [notes, setNotes] = useState("");
    const [savingEntry, setSavingEntry] = useState(false);
    const [entryMessage, setEntryMessage] = useState("");
    const [entryError, setEntryError] = useState("");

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

    const loadDashboard = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                `/api/admin/production/dashboard?date=${date}`,
                { cache: "no-store" }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || result.error || "Unable to load dashboard.");
            }

            setData(result);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, [date]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const summary = data?.summary;
    const role = data?.user?.role || "";

    const isAdmin = role === "ADMIN";
    const isViewer = role === "PRODUCTION_VIEWER";
    const isStaff =
        role === "CHIBHDA_STAFF" || role === "RAJKOT_STAFF";

    const locationLabel =
        role === "CHIBHDA_STAFF"
            ? "Chibhda Factory"
            : role === "RAJKOT_STAFF"
                ? "Rajkot HQ"
                : "All Locations";

    const dashboardTitle = "Production Management";

    // Keep Admin location selection synchronized with role.
    useEffect(() => {
        if (role === "CHIBHDA_STAFF") {
            setFormLocation("CHIBHDA");
        } else if (role === "RAJKOT_STAFF") {
            setFormLocation("RAJKOT");
        }
    }, [role]);

    async function submitEntry(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setEntryError("");
        setEntryMessage("");

        if (!data?.user?.role) {
            setEntryError("User role is not loaded. Refresh the page.");
            return;
        }

        if (isViewer) {
            setEntryError("Viewer account has read-only access.");
            return;
        }

        const quantity = Number(quantityCartons);

        if (!variantId) {
            setEntryError("Please select a product.");
            return;
        }

        if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0 ||
            quantity > 100000
        ) {
            setEntryError("Enter a valid carton quantity.");
            return;
        }

        if (!entryDate || entryDate > todayLocal()) {
            setEntryError("Future dates are not allowed.");
            return;
        }

        if (entryType === "SALES" && (
            customerName.length > 150 ||
            invoiceNumber.length > 100
        )) {
            setEntryError("Customer or invoice details are too long.");
            return;
        }

        if (notes.length > 500) {
            setEntryError("Notes cannot exceed 500 characters.");
            return;
        }

        setSavingEntry(true);

        try {
            const isSales = entryType === "SALES";

            const endpoint = isSales
                ? "/api/admin/production/products/sales"
                : "/api/admin/production";

            const payload = isSales
                ? {
                    variantId,
                    quantityCartons: quantity,
                    saleDate: entryDate,
                    customerName,
                    invoiceNumber,
                    notes,
                    ...(isAdmin ? { locationCode: formLocation } : {}),
                }
                : {
                    variantId,
                    quantityCartons: quantity,
                    productionDate: entryDate,
                    notes,
                    ...(isAdmin ? { locationCode: formLocation } : {}),
                };

            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || result.error || "Unable to save entry."
                );
            }

            setEntryMessage(
                isSales
                    ? "Sales entry saved and stock updated successfully."
                    : "Production entry saved and stock updated successfully."
            );

            setVariantId("");
            setQuantityCartons("");
            setCustomerName("");
            setInvoiceNumber("");
            setNotes("");
            setEntryDate(todayLocal());

            await loadDashboard();
        } catch (err) {
            setEntryError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSavingEntry(false);
        }
    }

    return (
        <main className="min-h-screen bg-paper-2 text-ink">
            {/* Header */}
            <header className="border-b border-ink/10 bg-paper">
                <div className="container-page flex flex-wrap items-center justify-between gap-4 py-5">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-bistar">
                            Bistar Beverages
                        </p>
                        <h1 className="mt-1 font-serif text-2xl sm:text-3xl">
                            {dashboardTitle}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            Stock, production, sales and factory operations
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {isAdmin && (
                            <Link
                                href="/admin"
                                className="rounded-full border border-ink/15 px-4 py-2 text-sm"
                            >
                                Admin Panel
                            </Link>
                        )}

                        {isStaff && (
                            <Link
                                href="/admin/production/daily-closing"
                                className="rounded-full border border-bistar px-4 py-2 text-sm text-bistar hover:bg-bistar hover:text-white"
                            >
                                Daily Closing
                            </Link>
                        )}

                        <button
                            onClick={loadDashboard}
                            disabled={loading}
                            className="rounded-full bg-ink px-4 py-2 text-sm text-white disabled:opacity-50"
                        >
                            {loading ? "Refreshing..." : "Refresh"}
                        </button>

                        <button
                            type="button"
                            onClick={handleSignOut}
                            className="rounded-full bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            <div className="container-page py-8">
                {/* Date filter */}
                <section className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-semibold">Overview</h2>
                        <p className="mt-1 text-sm text-muted">
                            Daily activity and current stock position
                        </p>
                    </div>

                    <label className="flex items-center gap-3 text-sm">
                        <span className="text-muted">Report date</span>
                        <input
                            type="date"
                            value={date}
                            max={todayLocal()}
                            onChange={(e) => setDate(e.target.value)}
                            className="rounded-xl border border-ink/15 bg-paper px-3 py-2"
                        />
                    </label>
                </section>

                {error && (
                    <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {loading && !data && (
                    <div className="rounded-2xl border border-ink/10 bg-paper p-10 text-center text-muted">
                        Loading production dashboard...
                    </div>
                )}

                {data && (
                    <>
                        {/* Production & Sales Entry */}
                        {!isViewer && (
                            <section className="mb-8 rounded-2xl border border-ink/10 bg-paper p-6">
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs uppercase tracking-widest text-bistar">
                                            Daily Operations
                                        </p>
                                        <h2 className="mt-1 text-2xl font-semibold">
                                            New Entry
                                        </h2>
                                        <p className="mt-1 text-sm text-muted">
                                            Record production or sales in cartons.
                                        </p>
                                    </div>

                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEntryType("PRODUCTION");
                                                setEntryError("");
                                                setEntryMessage("");
                                            }}
                                            className={`rounded-full px-5 py-2 text-sm ${entryType === "PRODUCTION"
                                                ? "bg-ink text-white"
                                                : "border border-ink/15"
                                                }`}
                                        >
                                            Production
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEntryType("SALES");
                                                setEntryError("");
                                                setEntryMessage("");
                                            }}
                                            className={`rounded-full px-5 py-2 text-sm ${entryType === "SALES"
                                                ? "bg-ink text-white"
                                                : "border border-ink/15"
                                                }`}
                                        >
                                            Sales
                                        </button>
                                    </div>
                                </div>

                                {entryError && (
                                    <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                                        {entryError}
                                    </div>
                                )}

                                {entryMessage && (
                                    <div className="mt-5 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                                        {entryMessage}
                                    </div>
                                )}

                                <form
                                    onSubmit={submitEntry}
                                    className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                                >
                                    {isAdmin && (
                                        <label className="text-sm">
                                            Location *
                                            <select
                                                required
                                                value={formLocation}
                                                onChange={(e) => setFormLocation(e.target.value)}
                                                className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3"
                                            >
                                                <option value="CHIBHDA">Chibhda Factory</option>
                                                <option value="RAJKOT">Rajkot HQ</option>
                                            </select>
                                        </label>
                                    )}

                                    <label className="text-sm">
                                        Product *
                                        <select
                                            required
                                            value={variantId}
                                            onChange={(e) => setVariantId(e.target.value)}
                                            className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3"
                                        >
                                            <option value="">Select Product</option>
                                            {(data.products || []).map((product: any) => (
                                                <option
                                                    key={product.variantId}
                                                    value={product.variantId}
                                                >
                                                    {product.productName || product.name || "Product"}
                                                    {product.sku ? ` · ${product.sku}` : ""}
                                                    {product.bottleSize ? ` · ${product.bottleSize}` : ""}
                                                </option>
                                            ))}
                                        </select>
                                    </label>

                                    <label className="text-sm">
                                        Quantity (Cartons) *
                                        <input
                                            required
                                            type="number"
                                            min="1"
                                            max="100000"
                                            step="1"
                                            value={quantityCartons}
                                            onChange={(e) => setQuantityCartons(e.target.value)}
                                            placeholder="Enter cartons"
                                            className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3"
                                        />
                                    </label>

                                    <label className="text-sm">
                                        {entryType === "SALES" ? "Sale Date" : "Production Date"} *
                                        <input
                                            required
                                            type="date"
                                            max={todayLocal()}
                                            value={entryDate}
                                            onChange={(e) => setEntryDate(e.target.value)}
                                            className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3"
                                        />
                                    </label>

                                    {entryType === "SALES" && (
                                        <>
                                            <label className="text-sm">
                                                Customer Name
                                                <input
                                                    maxLength={150}
                                                    value={customerName}
                                                    onChange={(e) => setCustomerName(e.target.value)}
                                                    placeholder="Customer name"
                                                    className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3"
                                                />
                                            </label>

                                            <label className="text-sm">
                                                Invoice Number
                                                <input
                                                    maxLength={100}
                                                    value={invoiceNumber}
                                                    onChange={(e) => setInvoiceNumber(e.target.value)}
                                                    placeholder="Invoice number"
                                                    className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3"
                                                />
                                            </label>
                                        </>
                                    )}

                                    <label className="text-sm md:col-span-2">
                                        Notes
                                        <input
                                            maxLength={500}
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                            placeholder="Optional notes"
                                            className="mt-2 w-full rounded-xl border border-ink/15 bg-white p-3"
                                        />
                                    </label>

                                    <div className="flex items-end">
                                        <button
                                            type="submit"
                                            disabled={savingEntry}
                                            className="w-full rounded-full bg-ink px-6 py-3 text-sm font-medium text-white disabled:opacity-50"
                                        >
                                            {savingEntry
                                                ? "Saving..."
                                                : entryType === "SALES"
                                                    ? "Save Sales Entry"
                                                    : "Save Production Entry"}
                                        </button>
                                    </div>
                                </form>
                            </section>
                        )}


                        {/* Company Daily Summary */}
                        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <MetricCard
                                title="Opening Stock"
                                value={summary?.totalOpeningStockCartons ?? 0}
                                description="Selected date · Cartons"
                            />

                            <MetricCard
                                title="Production"
                                value={summary?.totalProductionCartons ?? 0}
                                description="Selected date · Cartons"
                            />

                            <MetricCard
                                title="Sales"
                                value={summary?.totalSalesCartons ?? 0}
                                description="Selected date · Cartons"
                            />

                            <MetricCard
                                title="Closing Stock"
                                value={summary?.totalClosingStockCartons ?? 0}
                                description="Selected date · Cartons"
                            />
                        </section>

                        {/* Location overview */}
                        <section className="mt-10">
                            <h2 className="mb-4 text-xl font-semibold">
                                {isStaff ? "Your Location Stock" : "Location-wise Stock"}
                            </h2>

                            <div className="grid gap-5 lg:grid-cols-2">
                                {(data.locations || []).map((location) => (
                                    <article
                                        key={location.id}
                                        className="rounded-2xl border border-ink/10 bg-paper p-6"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-xs uppercase tracking-widest text-bistar">
                                                    {location.code}
                                                </p>
                                                <h3 className="mt-1 font-serif text-2xl">
                                                    {location.name}
                                                </h3>
                                            </div>
                                            <span className="rounded-full bg-paper-2 px-3 py-1 text-xs">
                                                {location.finalizedProducts} closed
                                            </span>
                                        </div>

                                        <p className="mt-6 text-sm text-muted">Current Stock</p>
                                        <p className="mt-1 text-4xl font-semibold">
                                            {number(location.currentStockCartons)}
                                            <span className="ml-2 text-sm font-normal text-muted">
                                                cartons
                                            </span>
                                        </p>

                                        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-ink/10 pt-5">
                                            <div>
                                                <p className="text-xs text-muted">Production</p>
                                                <p className="mt-1 text-lg font-semibold">
                                                    {number(location.productionCartons)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-muted">Sales</p>
                                                <p className="mt-1 text-lg font-semibold">
                                                    {number(location.salesCartons)}
                                                </p>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>

                        {/* Products */}
                        <section className="mt-10">
                            <h2 className="mb-4 text-xl font-semibold">
                                Product Overview
                            </h2>

                            <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-paper">
                                <table className="w-full min-w-[700px] text-left text-sm">
                                    <thead className="bg-paper-2 text-muted">
                                        <tr>
                                            <th className="p-4">Product</th>
                                            <th className="p-4">SKU</th>
                                            <th className="p-4">Bottle Size</th>
                                            <th className="p-4">Bottles / Carton</th>
                                            <th className="p-4">Type</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {(data.products || []).map((product: any) => (
                                            <tr
                                                key={product.variantId}
                                                className="border-t border-ink/10"
                                            >
                                                <td className="p-4">
                                                    <p className="font-medium">{product.productName}</p>
                                                    <p className="text-xs text-muted">
                                                        {product.brand || product.customerName || ""}
                                                    </p>
                                                </td>
                                                <td className="p-4">{product.sku || "—"}</td>
                                                <td className="p-4">{product.bottleSize || "—"}</td>
                                                <td className="p-4">{number(product.bottlesPerCarton)}</td>
                                                <td className="p-4">{product.productType || "—"}</td>
                                            </tr>
                                        ))}
                                        {data.products?.length === 0 && (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-muted">
                                                    No products added yet. Add products from Admin Panel.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Production and sales records */}
                        <section className="mt-10 grid gap-6 xl:grid-cols-2">
                            <div className="rounded-2xl border border-ink/10 bg-paper p-5">
                                <h2 className="text-lg font-semibold">Recent Production</h2>
                                <div className="mt-4 space-y-3">
                                    {(data.productionEntries || []).slice(0, 8).map((entry: any) => (
                                        <div
                                            key={entry.id}
                                            className="flex items-center justify-between gap-3 border-b border-ink/10 pb-3"
                                        >
                                            <div>
                                                <p className="text-sm font-medium">{getProductName(entry)}</p>
                                                <p className="text-xs text-muted">
                                                    {getLocationName(entry)} · {displayDate(entry.productionDate)}
                                                </p>
                                            </div>
                                            <p className="font-semibold">
                                                {number(entry.quantityCartons)} cartons
                                            </p>
                                        </div>
                                    ))}
                                    {data.productionEntries?.length === 0 && (
                                        <p className="py-5 text-sm text-muted">
                                            No production entries for this date.
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="rounded-2xl border border-ink/10 bg-paper p-5">
                                <h2 className="text-lg font-semibold">Recent Sales</h2>
                                <div className="mt-4 space-y-3">
                                    {(data.salesEntries || []).slice(0, 8).map((entry: any) => (
                                        <div
                                            key={entry.id}
                                            className="flex items-center justify-between gap-3 border-b border-ink/10 pb-3"
                                        >
                                            <div>
                                                <p className="text-sm font-medium">{getProductName(entry)}</p>
                                                <p className="text-xs text-muted">
                                                    {getLocationName(entry)} · {displayDate(entry.saleDate)}
                                                </p>
                                            </div>
                                            <p className="font-semibold">
                                                {number(entry.quantityCartons)} cartons
                                            </p>
                                        </div>
                                    ))}
                                    {data.salesEntries?.length === 0 && (
                                        <p className="py-5 text-sm text-muted">
                                            No sales entries for this date.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>

                        <p className="mt-8 text-center text-xs text-muted">
                            Report date: {displayDate(data.selectedDate)}
                        </p>
                    </>
                )}
            </div>
        </main>
    );
}
