"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
    data: any;
    date: string;
    onComplete: () => void;
};

type ManualValues = {
    opening: string;
    production: string;
    transferIn: string;
    transferOut: string;
    sales: string;
    notes: string;
};

const EMPTY_VALUES: ManualValues = {
    opening: "",
    production: "",
    transferIn: "",
    transferOut: "",
    sales: "",
    notes: "",
};

function format(value: number) {
    return value.toLocaleString("en-IN");
}

function readCartons(value: string, label: string): number {
    if (value.trim() === "") {
        throw new Error(`${label} is required.`);
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed < 0 || parsed > 1000000) {
        throw new Error(
            `${label} must be a whole number between 0 and 1,000,000.`
        );
    }

    return parsed;
}

export default function DailyClosingPanel({
    data,
    date,
    onComplete,
}: Props) {
    const role = data?.user?.role || "";
    const isAdmin = role === "ADMIN";
    const isViewer = role === "PRODUCTION_VIEWER";

    const locations = data?.locations || [];
    const products = data?.products || [];

    const staffLocationCode =
        role === "CHIBHDA_STAFF"
            ? "CHIBHDA"
            : role === "RAJKOT_STAFF"
                ? "RAJKOT"
                : "";

    // Daily Closing form location: always one real location, never "ALL".
    const [locationCode, setLocationCode] = useState(
        staffLocationCode || "CHIBHDA"
    );

    // History location is independent; Admin/Viewer can see both locations.
    const [historyLocationCode, setHistoryLocationCode] = useState(
        staffLocationCode || "ALL"
    );

    const [selectedVariantId, setSelectedVariantId] = useState("");
    const [values, setValues] = useState<ManualValues>(EMPTY_VALUES);
    const [openingLoading, setOpeningLoading] = useState(false);
    const [openingSource, setOpeningSource] = useState("");
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [historyMonth, setHistoryMonth] = useState(date.slice(0, 7));
    const [history, setHistory] = useState<any[]>([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");

    const selectedLocation = locations.find(
        (location: any) => location.code === locationCode
    );

    const productOptions = useMemo(
        () => products.filter((product: any) => product.variantId),
        [products]
    );

    useEffect(() => {
        console.log("API Products:", products.length);
        console.log("Dropdown Products:", productOptions.length);
        console.table(
            productOptions.map((p: any) => ({
                name: p.productName,
                variantId: p.variantId,
                sku: p.sku,
            }))
        );
    }, [products, productOptions]);

    useEffect(() => {
        if (!selectedVariantId && productOptions.length > 0) {
            setSelectedVariantId(productOptions[0].variantId);
        }
    }, [selectedVariantId, productOptions]);

    const selectedProduct =
        productOptions.find(
            (product: any) => product.variantId === selectedVariantId
        ) || null;

    const finalClosing = useMemo(() => {
        const fields = [
            values.opening,
            values.production,
            values.transferIn,
            values.transferOut,
            values.sales,
        ];

        if (fields.some((value) => value.trim() === "")) {
            return null;
        }

        const numbers = fields.map(Number);

        if (
            numbers.some(
                (value) => !Number.isSafeInteger(value) || value < 0
            )
        ) {
            return null;
        }

        return (
            numbers[0] +
            numbers[1] +
            numbers[2] -
            numbers[3] -
            numbers[4]
        );
    }, [values]);

    function updateValue(field: keyof ManualValues, value: string) {
        setValues((current) => ({
            ...current,
            [field]: value,
        }));

        setError("");
        setMessage("");
    }

    function selectProduct(variantId: string) {
        setSelectedVariantId(variantId);
        setValues(EMPTY_VALUES);
        setOpeningSource("");
        setError("");
        setMessage("");
    }

    // Automatically load the previous closing as today's opening stock.
    useEffect(() => {
        if (!selectedVariantId || !date || isViewer) {
            setOpeningLoading(false);
            return;
        }

        const controller = new AbortController();

        async function loadPreviousClosing() {
            setOpeningLoading(true);
            setOpeningSource("");
            setError("");

            try {
                const params = new URLSearchParams({
                    variantId: selectedVariantId,
                    closingDate: date,
                    locationCode,
                });

                const response = await fetch(
                    `/api/admin/production/closing?${params.toString()}`,
                    { signal: controller.signal }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load previous closing."
                    );
                }

                setValues((current) => ({
                    ...current,
                    opening: String(result.openingCartons ?? 0),
                }));

                setOpeningSource(
                    result.previousClosingDate
                        ? `Previous closing: ${String(
                            result.previousClosingDate
                        ).slice(0, 10)}`
                        : "No previous closing found. Opening starts at 0."
                );
            } catch (err) {
                if (
                    err instanceof Error &&
                    err.name === "AbortError"
                ) {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load previous opening stock."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setOpeningLoading(false);
                }
            }
        }

        loadPreviousClosing();

        return () => controller.abort();
    }, [selectedVariantId, locationCode, date, isViewer]);

    // Load monthly closing history.
    useEffect(() => {
        if (!historyMonth || !historyLocationCode) return;

        const controller = new AbortController();

        async function loadHistory() {
            setHistoryLoading(true);
            setHistoryError("");

            try {
                const params = new URLSearchParams({
                    history: "1",
                    month: historyMonth,
                    locationCode: historyLocationCode,
                });

                if (selectedVariantId) {
                    params.set("variantId", selectedVariantId);
                }

                const response = await fetch(
                    `/api/admin/production/closing?${params.toString()}`,
                    { signal: controller.signal }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load closing history."
                    );
                }

                setHistory(result.history || []);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") return;

                setHistoryError(
                    err instanceof Error
                        ? err.message
                        : "Unable to load history."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setHistoryLoading(false);
                }
            }
        }

        loadHistory();

        return () => controller.abort();
    }, [historyMonth, historyLocationCode, selectedVariantId]);

    async function saveClosing() {
        setError("");
        setMessage("");

        if (isViewer) {
            setError("View-only users cannot save daily closing.");
            return;
        }

        if (openingLoading) {
            setError("Please wait until Opening Stock is loaded.");
            return;
        }

        if (!selectedProduct) {
            setError("Please select a product.");
            return;
        }

        if (!selectedLocation && isAdmin) {
            setError("Please select a valid location.");
            return;
        }

        let openingCartons: number;
        let productionCartons: number;
        let transferInCartons: number;
        let transferOutCartons: number;
        let salesCartons: number;

        try {
            openingCartons = readCartons(values.opening, "Opening Stock");
            productionCartons = readCartons(values.production, "Production");
            transferInCartons = readCartons(values.transferIn, "Transfer In");
            transferOutCartons = readCartons(values.transferOut, "Transfer Out");
            salesCartons = readCartons(values.sales, "Sales");
        } catch (validationError) {
            setError(
                validationError instanceof Error
                    ? validationError.message
                    : "Please enter valid carton quantities."
            );
            return;
        }

        if (finalClosing === null || finalClosing < 0) {
            setError("Calculated closing stock is invalid or negative.");
            return;
        }

        const confirmed = window.confirm(
            `Save daily closing?\n\nProduct: ${selectedProduct.productName || selectedProduct.name
            }\nLocation: ${selectedLocation?.name || locationCode
            }\nDate: ${date}\nFinal Closing: ${format(finalClosing)} cartons`
        );

        if (!confirmed) return;

        setBusy(true);

        try {
            const response = await fetch(
                "/api/admin/production/closing/",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        variantId: selectedProduct.variantId,
                        closingDate: date,
                        locationCode,
                        openingCartons,
                        productionCartons,
                        transferInCartons,
                        transferOutCartons,
                        salesCartons,
                        notes: values.notes.trim(),
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to save daily closing."
                );
            }

            setMessage("Daily closing saved successfully.");
            setValues(EMPTY_VALUES);
            setSelectedVariantId("");
            setOpeningSource("");
            onComplete();
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? saveError.message
                    : "Something went wrong while saving."
            );
        } finally {
            setBusy(false);
        }
    }

    const inputClass =
        "mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-3 text-sm outline-none focus:border-bistar disabled:opacity-60";

    function quantityField(
        label: string,
        field: keyof Pick<
            ManualValues,
            "opening" | "production" | "transferIn" | "transferOut" | "sales"
        >,
        placeholder: string
    ) {
        return (
            <label className="block text-sm">
                <span className="text-xs text-muted">
                    {label} (Cartons) *
                </span>

                <input
                    className={inputClass}
                    type="number"
                    min="0"
                    max="1000000"
                    step="1"
                    inputMode="numeric"
                    placeholder={placeholder}
                    value={values[field]}
                    disabled={
                        isViewer ||
                        busy ||
                        (field === "opening" && openingLoading)
                    }
                    onChange={(event) =>
                        updateValue(field, event.target.value)
                    }
                />
            </label>
        );
    }

    return (
        <section className="mt-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-bistar">
                        Daily Operations
                    </p>

                    <h2 className="mt-1 text-2xl font-semibold">
                        Daily Closing & Stock Reconciliation
                    </h2>

                    <p className="mt-1 text-sm text-muted">
                        Select a product and manually enter all daily carton quantities.
                    </p>
                </div>

                <div className="min-w-52">
                    <label className="mb-1 block text-xs text-muted">
                        Select Location
                    </label>

                    <select
                        value={locationCode}
                        disabled={!isAdmin}
                        onChange={(event) => {
                            setLocationCode(event.target.value);
                            setSelectedVariantId("");
                            setValues(EMPTY_VALUES);
                            setOpeningSource("");
                            setError("");
                            setMessage("");
                        }}
                        className={inputClass}
                    >
                        <option value="CHIBHDA">Chibhda Factory</option>
                        <option value="RAJKOT">Rajkot HQ</option>
                    </select>
                </div>
            </div>

            {isViewer && (
                <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
                    View-only access. You cannot save closing.
                </div>
            )}

            {error && (
                <div className="mb-4 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
                    {error}
                </div>
            )}

            {message && (
                <div className="mb-4 rounded-xl border border-green-300 bg-green-50 p-4 text-sm text-green-700">
                    {message}
                </div>
            )}

            <div className="rounded-2xl border border-ink/10 bg-paper p-5">
                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm">
                        <span className="text-xs text-muted">
                            Select Product *
                        </span>

                        <select
                            className={inputClass}
                            value={selectedVariantId}
                            disabled={busy}
                            onChange={(event) =>
                                selectProduct(event.target.value)
                            }
                        >
                            <option value="">Choose product</option>

                            {productOptions.map((product: any) => (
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

                    <div className="rounded-xl bg-paper-2 p-3">
                        <p className="text-xs text-muted">Closing Date</p>
                        <p className="mt-1 font-medium">{date}</p>

                        {selectedProduct && (
                            <p className="mt-1 text-xs text-muted">
                                {selectedProduct.brand || ""}
                                {selectedProduct.productType
                                    ? ` · ${selectedProduct.productType}`
                                    : ""}
                            </p>
                        )}
                    </div>
                </div>

                {selectedProduct ? (
                    <>
                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div>
                                {quantityField(
                                    "Opening Stock",
                                    "opening",
                                    openingLoading
                                        ? "Loading previous closing..."
                                        : "Enter opening cartons"
                                )}

                                <p className="mt-1 text-xs text-muted">
                                    {openingLoading
                                        ? "Loading previous day's closing stock..."
                                        : openingSource ||
                                        "You can manually edit this quantity."}
                                </p>
                            </div>

                            {quantityField(
                                "Production",
                                "production",
                                "Enter production cartons"
                            )}

                            {quantityField(
                                "Transfer In",
                                "transferIn",
                                "Enter received cartons"
                            )}

                            {quantityField(
                                "Transfer Out",
                                "transferOut",
                                "Enter dispatched cartons"
                            )}

                            {quantityField(
                                "Sales",
                                "sales",
                                "Enter sold cartons"
                            )}

                            <div className="rounded-xl border border-bistar/40 bg-white p-4">
                                <p className="text-xs text-muted">
                                    Calculated Final Closing
                                </p>

                                <p className="mt-2 text-2xl font-semibold">
                                    {finalClosing === null
                                        ? "—"
                                        : format(finalClosing)}
                                </p>

                                <p className="text-xs text-muted">Cartons</p>
                            </div>
                        </div>

                        <label className="mt-5 block text-sm">
                            <span className="text-xs text-muted">
                                Notes (Optional)
                            </span>

                            <input
                                className={inputClass}
                                type="text"
                                maxLength={500}
                                placeholder="Add closing notes"
                                value={values.notes}
                                disabled={busy}
                                onChange={(event) =>
                                    updateValue("notes", event.target.value)
                                }
                            />
                        </label>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
                            <p className="text-xs text-muted">
                                All quantities must be entered manually in whole cartons.
                            </p>

                            <button
                                type="button"
                                onClick={saveClosing}
                                disabled={
                                    isViewer ||
                                    busy ||
                                    openingLoading ||
                                    finalClosing === null ||
                                    finalClosing < 0
                                }
                                className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                {busy
                                    ? "Saving..."
                                    : openingLoading
                                        ? "Loading Opening..."
                                        : "Save Product Closing"}
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="mt-5 rounded-xl bg-paper-2 p-6 text-center text-sm text-muted">
                        Select a product to enter its daily carton quantities.

                        {productOptions.length === 0 && (
                            <p className="mt-2">
                                No active product variants are available.
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* DAILY CLOSING HISTORY */}
            <div className="mt-8 rounded-2xl border border-ink/10 bg-paper p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-bistar">
                            Reports & Records
                        </p>

                        <h2 className="mt-1 text-xl font-semibold">
                            Daily Closing History
                        </h2>

                        <p className="mt-1 text-sm text-muted">
                            View saved daily closing records month-wise.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <label className="text-xs text-muted">
                            Select Location
                            <select
                                value={historyLocationCode}
                                disabled={!isAdmin && !isViewer}
                                onChange={(event) =>
                                    setHistoryLocationCode(event.target.value)
                                }
                                className={inputClass}
                            >
                                {isAdmin || isViewer ? (
                                    <option value="ALL">All Locations</option>
                                ) : null}
                                <option value="CHIBHDA">Chibhda Factory</option>
                                <option value="RAJKOT">Rajkot HQ</option>
                            </select>
                        </label>

                        <label className="text-xs text-muted">
                            Select Month
                            <input
                                type="month"
                                value={historyMonth}
                                onChange={(event) =>
                                    setHistoryMonth(event.target.value)
                                }
                                className={inputClass}
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() => {
                                setHistoryMonth(date.slice(0, 7));
                            }}
                            className="self-end rounded-xl border border-ink/15 px-4 py-3 text-sm"
                        >
                            Current Month
                        </button>
                    </div>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-paper-2 p-4">
                        <p className="text-xs text-muted">Total Entries</p>
                        <p className="mt-1 text-2xl font-semibold">
                            {history.length}
                        </p>
                    </div>

                    <div className="rounded-xl bg-paper-2 p-4">
                        <p className="text-xs text-muted">Total Production</p>
                        <p className="mt-1 text-2xl font-semibold">
                            {format(
                                history.reduce(
                                    (sum, item) => sum + item.productionCartons,
                                    0
                                )
                            )}
                            <span className="ml-1 text-xs font-normal text-muted">
                                Cartons
                            </span>
                        </p>
                    </div>

                    <div className="rounded-xl bg-paper-2 p-4">
                        <p className="text-xs text-muted">Total Sales</p>
                        <p className="mt-1 text-2xl font-semibold">
                            {format(
                                history.reduce(
                                    (sum, item) => sum + item.salesCartons,
                                    0
                                )
                            )}
                            <span className="ml-1 text-xs font-normal text-muted">
                                Cartons
                            </span>
                        </p>
                    </div>
                </div>

                {historyError && (
                    <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                        {historyError}
                    </div>
                )}

                {historyLoading ? (
                    <div className="py-10 text-center text-sm text-muted">
                        Loading closing history...
                    </div>
                ) : history.length === 0 ? (
                    <div className="mt-5 rounded-xl bg-paper-2 p-8 text-center">
                        <p className="font-medium">No closing records found.</p>
                        <p className="mt-1 text-sm text-muted">
                            Saved records for this month will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="mt-5 overflow-x-auto rounded-xl border border-ink/10">
                        <table className="w-full min-w-[950px] text-left text-sm">
                            <thead className="bg-paper-2 text-xs text-muted">
                                <tr>
                                    <th className="p-3">Date</th>
                                    <th className="p-3">Location</th>
                                    <th className="p-3">Product</th>
                                    <th className="p-3">Opening</th>
                                    <th className="p-3">Production</th>
                                    <th className="p-3">Transfer In</th>
                                    <th className="p-3">Transfer Out</th>
                                    <th className="p-3">Sales</th>
                                    <th className="p-3">Final Closing</th>
                                </tr>
                            </thead>

                            <tbody>
                                {history.map((item: any) => (
                                    <tr
                                        key={item.id}
                                        className="border-t border-ink/10"
                                    >
                                        <td className="whitespace-nowrap p-3">
                                            {String(item.closingDate).slice(0, 10)}
                                        </td>

                                        <td className="whitespace-nowrap p-3">
                                            {item.location?.name ||
                                                (item.location?.code === "CHIBHDA"
                                                    ? "Chibhda Factory"
                                                    : item.location?.code === "RAJKOT"
                                                        ? "Rajkot HQ"
                                                        : "—")}
                                        </td>

                                        <td className="p-3 font-medium">
                                            {item.variant?.product?.name || "Product"}
                                            {item.variant?.sku
                                                ? ` (${item.variant.sku})`
                                                : ""}
                                        </td>

                                        <td className="p-3">
                                            {format(item.openingCartons)}
                                        </td>

                                        <td className="p-3">
                                            {format(item.productionCartons)}
                                        </td>

                                        <td className="p-3">
                                            {format(item.transferInCartons)}
                                        </td>

                                        <td className="p-3">
                                            {format(item.transferOutCartons)}
                                        </td>

                                        <td className="p-3">
                                            {format(item.salesCartons)}
                                        </td>

                                        <td className="p-3 font-semibold text-bistar">
                                            {format(item.closingCartons)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <p className="mt-3 text-xs text-muted">
                    All quantities are displayed in cartons. Records are filtered by
                    selected location and month. Admin and Viewer can select All Locations.
                </p>
            </div>
        </section>
    );
}