
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

type PackingConfiguration = {
    id: string;
    version: number;
    bottlesPerCarton: number;
};

type Variant = {
    id: string;
    sku: string;
    bottleSize: string;
    description?: string | null;
    isActive: boolean;
    packingConfigurations: PackingConfiguration[];
};

type Product = {
    id: string;
    name: string;
    brand: string | null;
    productType: "REGULAR" | "CUSTOM";
    customer?: { companyName: string } | null;
    isActive: boolean;
    variants: Variant[];
};

type Location = {
    id: string;
    code: "CHIBHDA" | "RAJKOT";
    name: string;
};

type Entry = {
    id: string;
    quantityCartons: number;
    bottlesPerCartonSnapshot: number;
    productionDate: string;
    notes?: string | null;
    location?: Location;
    variant?: {
        sku: string;
        bottleSize: string;
        product?: {
            name: string;
            brand?: string | null;
        };
    };
    createdBy?: {
        id: string;
        name: string;
    };
};

type User = {
    id: string;
    name: string;
    role: string;
};

type ProductionData = {
    success: boolean;
    user: User;
    locations: Location[];
    products: Product[];
    entries: Entry[];
};

function getToday() {
    const date = new Date();
    const localDate = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );
    return localDate.toISOString().slice(0, 10);
}

function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN");
}

export default function ProductionEntryPage() {
    const [data, setData] = useState<ProductionData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [locationCode, setLocationCode] = useState<
        "CHIBHDA" | "RAJKOT"
    >("CHIBHDA");

    const [variantId, setVariantId] = useState("");
    const [quantity, setQuantity] = useState("1");
    const [productionDate, setProductionDate] = useState(getToday);
    const [notes, setNotes] = useState("");

    // Edit states
    const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
    const [editQuantity, setEditQuantity] = useState("1");
    const [editNotes, setEditNotes] = useState("");
    const [editSaving, setEditSaving] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/admin/production", {
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to load production data."
                );
            }

            setData(result);

            if (result.user.role === "CHIBHDA_STAFF") {
                setLocationCode("CHIBHDA");
            } else if (result.user.role === "RAJKOT_STAFF") {
                setLocationCode("RAJKOT");
            } else if (
                result.user.role === "ADMIN" &&
                result.locations?.length
            ) {
                setLocationCode(result.locations[0].code);
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load production data."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadData();
    }, [loadData]);

    const isAdmin = data?.user.role === "ADMIN";
    const isViewer = data?.user.role === "PRODUCTION_VIEWER";

    const canSubmit =
        data?.user.role === "ADMIN" ||
        data?.user.role === "CHIBHDA_STAFF" ||
        data?.user.role === "RAJKOT_STAFF";

    const variants = useMemo(() => {
        return (data?.products || []).flatMap((product) =>
            product.variants
                .filter((variant) => variant.isActive)
                .map((variant) => ({
                    ...variant,
                    productName: product.name,
                    brand: product.brand,
                    productType: product.productType,
                    customerName: product.customer?.companyName,
                    bottlesPerCarton:
                        variant.packingConfigurations?.[0]?.bottlesPerCarton || 0,
                }))
        );
    }, [data]);

    const selectedVariant = variants.find(
        (variant) => variant.id === variantId
    );

    const cartonQuantity = Number(quantity);
    const bottlesPerCarton = selectedVariant?.bottlesPerCarton || 0;

    async function saveProduction(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!variantId) {
            setError("Please select a product.");
            return;
        }

        if (
            !Number.isSafeInteger(cartonQuantity) ||
            cartonQuantity <= 0 ||
            cartonQuantity > 100000
        ) {
            setError("Enter a valid carton quantity.");
            return;
        }

        if (!productionDate || productionDate > getToday()) {
            setError("Please select a valid production date.");
            return;
        }

        if (!bottlesPerCarton) {
            setError("Packing configuration is missing for this product.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch("/api/admin/production", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    variantId,
                    quantityCartons: cartonQuantity,
                    productionDate,
                    notes,
                    ...(isAdmin ? { locationCode } : {}),
                }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to save production entry."
                );
            }

            setSuccess(
                `Production saved successfully! ${cartonQuantity} cartons added to stock.`
            );

            setQuantity("1");
            setNotes("");
            setVariantId("");

            await loadData();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save production entry."
            );
        } finally {
            setSaving(false);
        }
    }

    // Open an existing production entry for editing.
    function openEdit(entry: Entry) {
        setEditingEntry(entry);
        setEditQuantity(String(entry.quantityCartons));
        setEditNotes(entry.notes || "");
        setError("");
        setSuccess("");

        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: "smooth",
        });
    }

    // Update production entry through the existing secured PUT API.
    async function saveEditedProduction(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!editingEntry) return;

        const newQuantity = Number(editQuantity);

        if (
            !Number.isSafeInteger(newQuantity) ||
            newQuantity <= 0 ||
            newQuantity > 100000
        ) {
            setError("Enter a valid carton quantity.");
            return;
        }

        if (editNotes.length > 500) {
            setError("Notes cannot exceed 500 characters.");
            return;
        }

        setEditSaving(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `/api/admin/production/${editingEntry.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        quantityCartons: newQuantity,
                        notes: editNotes,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Unable to update production entry."
                );
            }

            setSuccess(
                "Production entry updated and stock adjusted successfully."
            );

            setEditingEntry(null);
            setEditQuantity("1");
            setEditNotes("");

            await loadData();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to update production entry."
            );
        } finally {
            setEditSaving(false);
        }
    }

    if (loading) {
        return (
            <main className="min-h-screen bg-paper-2 p-8">
                <p className="text-center text-muted">
                    Loading production entry...
                </p>
            </main>
        );
    }

    if (!data) {
        return (
            <main className="min-h-screen bg-paper-2 p-8">
                <div className="mx-auto max-w-xl rounded-2xl bg-white p-6">
                    <p className="text-red-600">
                        {error || "Unable to load data."}
                    </p>

                    <button
                        onClick={loadData}
                        className="mt-4 rounded-full bg-ink px-5 py-2 text-white"
                    >
                        Retry
                    </button>
                </div>
            </main>
        );
    }

    const locationName =
        data.locations.find(
            (location) => location.code === locationCode
        )?.name || locationCode;

    return (
        <main className="min-h-screen bg-paper-2 text-ink">
            <header className="border-b border-ink/10 bg-white">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5">
                    <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-[#f60293]">
                            Bistar Beverages
                        </p>

                        <h1 className="mt-1 text-2xl font-semibold">
                            Production Entry
                        </h1>

                        <p className="mt-1 text-sm text-muted">
                            Record daily factory production and update stock.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <Link
                            href="/admin/production"
                            className="rounded-full border border-ink/15 px-4 py-2 text-sm"
                        >
                            Dashboard
                        </Link>

                        <Link
                            href="/admin"
                            className="rounded-full bg-ink px-4 py-2 text-sm text-white"
                        >
                            Admin Panel
                        </Link>
                    </div>
                </div>
            </header>

            <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
                {/* User information */}
                <section className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-ink/10 bg-white p-5">
                        <p className="text-sm text-muted">Logged-in User</p>
                        <p className="mt-2 text-lg font-semibold">
                            {data.user.name}
                        </p>
                        <p className="mt-1 text-xs text-muted">
                            {data.user.role}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-ink/10 bg-white p-5">
                        <p className="text-sm text-muted">
                            Production Location
                        </p>

                        <p className="mt-2 text-lg font-semibold">
                            {isAdmin ? "Admin can select" : locationName}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                            Location is controlled by your account permissions.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-ink/10 bg-white p-5">
                        <p className="text-sm text-muted">
                            Active Product Variants
                        </p>

                        <p className="mt-2 text-3xl font-semibold">
                            {variants.length}
                        </p>

                        <p className="mt-1 text-xs text-muted">
                            Available for production
                        </p>
                    </div>
                </section>

                {/* Messages */}
                {error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                        {success}
                    </div>
                )}

                {/* Viewer message */}
                {isViewer ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
                        You have view-only access. You can review production
                        history but cannot create or edit production entries.
                    </div>
                ) : (
                    /* New Production Form */
                    <form
                        onSubmit={saveProduction}
                        className="space-y-6 rounded-2xl border border-ink/10 bg-white p-6"
                    >
                        <div>
                            <h2 className="text-xl font-semibold">
                                New Production Record
                            </h2>

                            <p className="mt-1 text-sm text-muted">
                                Enter the quantity produced at the selected location.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            {isAdmin && (
                                <label className="space-y-2 text-sm">
                                    <span className="font-medium">
                                        Production Location *
                                    </span>

                                    <select
                                        required
                                        value={locationCode}
                                        onChange={(event) =>
                                            setLocationCode(
                                                event.target.value as
                                                | "CHIBHDA"
                                                | "RAJKOT"
                                            )
                                        }
                                        className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3"
                                    >
                                        {data.locations.map((location) => (
                                            <option
                                                key={location.id}
                                                value={location.code}
                                            >
                                                {location.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}

                            <label className="space-y-2 text-sm">
                                <span className="font-medium">
                                    Production Date *
                                </span>

                                <input
                                    required
                                    type="date"
                                    max={getToday()}
                                    value={productionDate}
                                    onChange={(event) =>
                                        setProductionDate(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3"
                                />
                            </label>

                            <label className="space-y-2 text-sm md:col-span-2">
                                <span className="font-medium">
                                    Product / Bottle Size *
                                </span>

                                <select
                                    required
                                    value={variantId}
                                    onChange={(event) =>
                                        setVariantId(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3"
                                >
                                    <option value="">
                                        Select product and bottle size
                                    </option>

                                    {variants.map((variant) => (
                                        <option
                                            key={variant.id}
                                            value={variant.id}
                                        >
                                            {variant.productName} —{" "}
                                            {variant.bottleSize} — {variant.sku}
                                            {variant.customerName
                                                ? ` (${variant.customerName})`
                                                : ""}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="space-y-2 text-sm">
                                <span className="font-medium">
                                    Production Quantity (Cartons) *
                                </span>

                                <input
                                    required
                                    type="number"
                                    min="1"
                                    max="100000"
                                    step="1"
                                    value={quantity}
                                    onChange={(event) =>
                                        setQuantity(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3"
                                />
                            </label>

                            <div className="rounded-xl bg-pink-50 p-4">
                                <p className="text-sm text-neutral-600">
                                    Packing Configuration
                                </p>

                                <p className="mt-2 text-lg font-semibold">
                                    {bottlesPerCarton
                                        ? `${bottlesPerCarton} bottles / carton`
                                        : "Select a product"}
                                </p>

                                <p className="mt-1 text-xs text-neutral-500">
                                    {selectedVariant
                                        ? `${selectedVariant.productName} · ${selectedVariant.bottleSize}`
                                        : "Packing is loaded from product settings."}
                                </p>
                            </div>

                            <div className="rounded-xl border border-pink-200 bg-white p-4 md:col-span-2">
                                <p className="text-sm text-muted">
                                    Total Production Quantity
                                </p>

                                <p className="mt-1 text-3xl font-semibold text-[#f60293]">
                                    {Number.isSafeInteger(cartonQuantity) &&
                                        cartonQuantity > 0
                                        ? `${cartonQuantity.toLocaleString("en-IN")} Cartons`
                                        : "0 Cartons"}
                                </p>

                                <p className="mt-1 text-xs text-muted">
                                    {bottlesPerCarton > 0
                                        ? `Packing: ${bottlesPerCarton} bottles per carton`
                                        : "Select a product to view packing"}
                                </p>
                            </div>

                            <label className="space-y-2 text-sm md:col-span-2">
                                <span className="font-medium">Notes</span>

                                <textarea
                                    rows={3}
                                    maxLength={500}
                                    value={notes}
                                    onChange={(event) =>
                                        setNotes(event.target.value)
                                    }
                                    placeholder="Optional production details..."
                                    className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3"
                                />

                                <span className="text-xs text-muted">
                                    Maximum 500 characters.
                                </span>
                            </label>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
                            <p className="text-xs text-muted">
                                Saving this entry automatically increases the
                                selected location's stock.
                            </p>

                            <button
                                type="submit"
                                disabled={
                                    saving ||
                                    !canSubmit ||
                                    variants.length === 0
                                }
                                className="rounded-full bg-[#f60293] px-7 py-3 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving
                                    ? "Saving Production..."
                                    : "SAVE PRODUCTION"}
                            </button>
                        </div>
                    </form>
                )}

                {/* Production History */}
                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-xl font-semibold">
                                Production History
                            </h2>

                            <p className="mt-1 text-sm text-muted">
                                Latest production records across both locations.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={loadData}
                            className="rounded-full border border-ink/15 bg-white px-4 py-2 text-sm"
                        >
                            Refresh History
                        </button>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white">
                        <table className="w-full min-w-[750px] text-left text-sm">
                            <thead className="bg-paper-2 text-muted">
                                <tr>
                                    <th className="p-4">Date</th>
                                    <th className="p-4">Product</th>
                                    <th className="p-4">Location</th>
                                    <th className="p-4">Cartons</th>
                                    <th className="p-4">Entered By</th>
                                    <th className="p-4">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {data.entries.map((entry) => {
                                    const canEditEntry =
                                        isAdmin ||
                                        (
                                            !isViewer &&
                                            entry.createdBy?.id === data.user.id
                                        );

                                    return (
                                        <tr
                                            key={entry.id}
                                            className="border-t border-ink/10"
                                        >
                                            <td className="p-4">
                                                {formatDate(entry.productionDate)}
                                            </td>

                                            <td className="p-4">
                                                <p className="font-medium">
                                                    {entry.variant?.product?.name ||
                                                        "Product"}
                                                </p>

                                                <p className="text-xs text-muted">
                                                    {entry.variant?.bottleSize} ·{" "}
                                                    {entry.variant?.sku}
                                                </p>
                                            </td>

                                            <td className="p-4">
                                                {entry.location?.name || "—"}
                                            </td>

                                            <td className="p-4 font-semibold">
                                                {entry.quantityCartons.toLocaleString(
                                                    "en-IN"
                                                )}
                                            </td>

                                            <td className="p-4">
                                                {entry.createdBy?.name || "—"}
                                            </td>

                                            <td className="p-4">
                                                {canEditEntry && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEdit(entry)
                                                        }
                                                        className="rounded-full border border-[#f60293] px-4 py-2 text-xs font-semibold text-[#f60293] hover:bg-pink-50"
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {data.entries.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="p-10 text-center text-muted"
                                        >
                                            No production records available yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                {/* Edit Production Form */}
                {editingEntry && (
                    <section
                        className="space-y-5 rounded-2xl border border-pink-200 bg-white p-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#f60293]">
                                    Update Record
                                </p>

                                <h2 className="mt-1 text-xl font-semibold">
                                    Edit Production Entry
                                </h2>

                                <p className="mt-1 text-sm text-muted">
                                    {editingEntry.variant?.product?.name ||
                                        "Product"}{" "}
                                    · {editingEntry.location?.name || "Location"}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingEntry(null)}
                                className="rounded-full border border-ink/15 px-4 py-2 text-sm"
                            >
                                Cancel
                            </button>
                        </div>

                        <form
                            onSubmit={saveEditedProduction}
                            className="space-y-5"
                        >
                            <label className="block space-y-2 text-sm">
                                <span className="font-medium">
                                    Production Quantity (Cartons)
                                </span>

                                <input
                                    type="number"
                                    min="1"
                                    max="100000"
                                    step="1"
                                    required
                                    value={editQuantity}
                                    onChange={(event) =>
                                        setEditQuantity(event.target.value)
                                    }
                                    className="w-full rounded-xl border border-ink/15 px-4 py-3"
                                />
                            </label>

                            <div className="rounded-xl bg-pink-50 p-4">
                                <p className="text-sm text-neutral-600">
                                    Original quantity
                                </p>

                                <p className="mt-1 text-lg font-semibold">
                                    {editingEntry.quantityCartons} Cartons
                                </p>

                                <p className="mt-1 text-xs text-neutral-500">
                                    New quantity: {editQuantity || 0} Cartons
                                </p>
                            </div>

                            <label className="block space-y-2 text-sm">
                                <span className="font-medium">Notes</span>

                                <textarea
                                    rows={3}
                                    maxLength={500}
                                    value={editNotes}
                                    onChange={(event) =>
                                        setEditNotes(event.target.value)
                                    }
                                    placeholder="Production details..."
                                    className="w-full rounded-xl border border-ink/15 px-4 py-3"
                                />
                            </label>

                            <div className="flex flex-wrap gap-3">
                                <button
                                    type="submit"
                                    disabled={editSaving}
                                    className="rounded-full bg-[#f60293] px-7 py-3 font-semibold text-white disabled:opacity-50"
                                >
                                    {editSaving
                                        ? "Updating..."
                                        : "UPDATE PRODUCTION"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setEditingEntry(null)}
                                    disabled={editSaving}
                                    className="rounded-full border border-ink/15 px-7 py-3 text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </main>
    );
}
