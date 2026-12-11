
"use client";

import { useCallback, useEffect, useState } from "react";

type Variant = {
    id: string;
    sku: string;
    bottleSize: string;
    description?: string | null;
    packingConfigurations: {
        id: string;
        version: number;
        bottlesPerCarton: number;
    }[];
    inventoryBalances?: {
        cartonsOnHand: number;
        location: {
            code: "CHIBHDA" | "RAJKOT";
            name: string;
        };
    }[];
};

type Product = {
    id: string;
    name: string;
    brand: string | null;
    productType: "REGULAR" | "CUSTOM";
    customerId: string | null;
    description: string | null;
    isActive: boolean;
    customer?: { companyName: string } | null;
    variants: Variant[];
};

type DraftVariant = {
    sku: string;
    bottleSize: string;
    bottlesPerCarton: string;
    description: string;
};

const emptyVariant = (): DraftVariant => ({
    sku: "",
    bottleSize: "",
    bottlesPerCarton: "48",
    description: "",
});

export default function ProductsPanel({
    role = "ADMIN",
}: {
    role?: string;
}) {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [name, setName] = useState("");
    const [brand, setBrand] = useState("");
    const [productType, setProductType] =
        useState<"REGULAR" | "CUSTOM">("REGULAR");
    const [customerId, setCustomerId] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [description, setDescription] = useState("");
    const [variants, setVariants] = useState<DraftVariant[]>([
        emptyVariant(),
    ]);

    const canManage = role === "ADMIN";

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch("/api/admin/production/products", {
                cache: "no-store",
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load products.");
            }

            setProducts(data.products || []);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadProducts();

        const interval = window.setInterval(() => {
            void loadProducts();
        }, 5000);

        return () => window.clearInterval(interval);
    }, [loadProducts]);

    function updateVariant(
        index: number,
        field: keyof DraftVariant,
        value: string
    ) {
        setVariants((current) =>
            current.map((variant, i) =>
                i === index ? { ...variant, [field]: value } : variant
            )
        );
    }

    function resetForm() {
        setName("");
        setBrand("");
        setProductType("REGULAR");
        setCustomerId("");
        setImageUrl("");
        setDescription("");
        setVariants([emptyVariant()]);
    }

    async function createProduct(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!canManage) {
            setError("Only Main Admin can add products.");
            return;
        }

        if (productType === "CUSTOM" && !customerId.trim()) {
            setError("Custom product માટે Customer ID જરૂરી છે.");
            return;
        }

        setSaving(true);

        try {
            const response = await fetch("/api/admin/production/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name,
                    brand,
                    productType,
                    customerId: productType === "CUSTOM" ? customerId.trim() : null,
                    imageUrl,
                    description,
                    variants: variants.map((variant) => ({
                        sku: variant.sku,
                        bottleSize: variant.bottleSize,
                        bottlesPerCarton: Number(variant.bottlesPerCarton),
                        description: variant.description,
                    })),
                }),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Product creation failed.");
            }

            setSuccess("Product successfully added!");
            resetForm();
            await loadProducts();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    }

    async function deleteProduct(product: Product) {
        if (!canManage) {
            setError("Only Main Admin can delete products.");
            return;
        }

        const confirmed = window.confirm(
            `Are you sure you want to permanently delete "${product.name}"?\n\nThis will also delete its variants, stock balances, production, sales, transfers, stock movements and daily closing records. This action cannot be undone.`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");
        setDeletingId(product.id);

        try {
            const response = await fetch(
                `/api/admin/production/products/${encodeURIComponent(product.id)}`,
                { method: "DELETE" }
            );

            const data = await response.json().catch(() => ({}));

            if (!response.ok || data.success === false) {
                throw new Error(data.message || "Product deletion failed.");
            }

            setSuccess(`"${product.name}" was deleted successfully.`);
            await loadProducts();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Unable to delete product."
            );
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <div className="space-y-8">
            <div>
                <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">
                    Bistar Production
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-neutral-900">
                    Product Management
                </h2>
                <p className="mt-2 text-sm text-neutral-500">
                    Manage products, bottle sizes, SKUs and carton packing.
                </p>
            </div>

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

            {canManage && (
                <form
                    onSubmit={createProduct}
                    className="space-y-6 rounded-2xl border border-neutral-200 bg-white p-6"
                >
                    <div>
                        <h3 className="text-xl font-semibold">Add New Product</h3>
                        <p className="mt-1 text-sm text-neutral-500">
                            Create a regular Bistar product or a customer-specific product.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                        <label className="space-y-2 text-sm">
                            <span className="font-medium">Product Name *</span>
                            <input
                                required
                                maxLength={150}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Bistar Premium Water"
                                className="w-full rounded-xl border border-neutral-200 px-4 py-3 outline-none focus:border-pink-500"
                            />
                        </label>

                        <label className="space-y-2 text-sm">
                            <span className="font-medium">Brand</span>
                            <input
                                value={brand}
                                onChange={(e) => setBrand(e.target.value)}
                                placeholder="e.g. Bistar / Rewake"
                                className="w-full rounded-xl border border-neutral-200 px-4 py-3 outline-none focus:border-pink-500"
                            />
                        </label>

                        <label className="space-y-2 text-sm">
                            <span className="font-medium">Product Type *</span>
                            <select
                                value={productType}
                                onChange={(e) =>
                                    setProductType(e.target.value as "REGULAR" | "CUSTOM")
                                }
                                className="w-full rounded-xl border border-neutral-200 px-4 py-3"
                            >
                                <option value="REGULAR">Regular Product</option>
                                <option value="CUSTOM">Custom / Private Label</option>
                            </select>
                        </label>

                        {productType === "CUSTOM" && (
                            <label className="space-y-2 text-sm">
                                <span className="font-medium">Customer ID *</span>
                                <input
                                    required
                                    value={customerId}
                                    onChange={(e) => setCustomerId(e.target.value)}
                                    placeholder="Existing customer database ID"
                                    className="w-full rounded-xl border border-neutral-200 px-4 py-3"
                                />
                                <span className="block text-xs text-neutral-500">
                                    Customer Management API બનાવ્યા પછી અહીં dropdown આવશે.
                                </span>
                            </label>
                        )}

                        <label className="space-y-2 text-sm">
                            <span className="font-medium">Product Image URL</span>
                            <input
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                placeholder="/images/products/product.png"
                                className="w-full rounded-xl border border-neutral-200 px-4 py-3"
                            />
                        </label>

                        <label className="space-y-2 text-sm md:col-span-2">
                            <span className="font-medium">Description</span>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={3}
                                placeholder="Product details..."
                                className="w-full rounded-xl border border-neutral-200 px-4 py-3"
                            />
                        </label>
                    </div>

                    <div className="border-t border-neutral-100 pt-5">
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h4 className="font-semibold">Product Variants</h4>
                                <p className="text-xs text-neutral-500">
                                    Each bottle size / packing combination gets its own SKU.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setVariants((current) => [...current, emptyVariant()])
                                }
                                className="rounded-full border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-50"
                            >
                                + Add Variant
                            </button>
                        </div>

                        <div className="space-y-4">
                            {variants.map((variant, index) => (
                                <div
                                    key={index}
                                    className="grid gap-3 rounded-xl bg-neutral-50 p-4 md:grid-cols-2"
                                >
                                    <div className="flex items-center justify-between md:col-span-2">
                                        <span className="text-sm font-semibold">
                                            Variant {index + 1}
                                        </span>
                                        {variants.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setVariants((current) =>
                                                        current.filter((_, i) => i !== index)
                                                    )
                                                }
                                                className="text-sm text-red-600"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>

                                    <label className="space-y-1 text-sm">
                                        <span>SKU / Product Code *</span>
                                        <input
                                            required
                                            value={variant.sku}
                                            onChange={(e) =>
                                                updateVariant(index, "sku", e.target.value)
                                            }
                                            placeholder="BIS-250"
                                            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2"
                                        />
                                    </label>

                                    <label className="space-y-1 text-sm">
                                        <span>Bottle Size *</span>
                                        <input
                                            required
                                            value={variant.bottleSize}
                                            onChange={(e) =>
                                                updateVariant(index, "bottleSize", e.target.value)
                                            }
                                            placeholder="250ml / 500ml / 1L"
                                            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2"
                                        />
                                    </label>

                                    <label className="space-y-1 text-sm">
                                        <span>Bottles per Carton *</span>
                                        <input
                                            required
                                            type="number"
                                            min="1"
                                            max="10000"
                                            value={variant.bottlesPerCarton}
                                            onChange={(e) =>
                                                updateVariant(
                                                    index,
                                                    "bottlesPerCarton",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2"
                                        />
                                    </label>

                                    <label className="space-y-1 text-sm">
                                        <span>Variant Description</span>
                                        <input
                                            value={variant.description}
                                            onChange={(e) =>
                                                updateVariant(index, "description", e.target.value)
                                            }
                                            placeholder="Optional details"
                                            className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2"
                                        />
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-full bg-[#f60293] px-7 py-3 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "CREATE PRODUCT"}
                    </button>
                </form>
            )}

            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-semibold">Existing Products</h3>
                    <button
                        type="button"
                        onClick={() => void loadProducts()}
                        className="rounded-full border border-neutral-300 px-4 py-2 text-sm"
                    >
                        Refresh
                    </button>
                </div>

                {loading ? (
                    <p className="py-8 text-sm text-neutral-500">Loading products...</p>
                ) : products.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center">
                        <p className="font-medium">No products added yet</p>
                        <p className="mt-2 text-sm text-neutral-500">
                            Add your first product using the form above.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {products.map((product) => (
                            <article
                                key={product.id}
                                className="rounded-2xl border border-neutral-200 bg-white p-5"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <p className="text-xs uppercase tracking-wider text-neutral-500">
                                            {product.brand || "No brand"} · {product.productType}
                                        </p>
                                        <h4 className="mt-1 text-lg font-semibold">
                                            {product.name}
                                        </h4>
                                        {product.customer && (
                                            <p className="mt-1 text-sm text-neutral-500">
                                                Customer: {product.customer.companyName}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex shrink-0 flex-col items-end gap-2">
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs ${product.isActive
                                                ? "bg-green-100 text-green-700"
                                                : "bg-neutral-100 text-neutral-500"
                                                }`}
                                        >
                                            {product.isActive ? "Active" : "Inactive"}
                                        </span>

                                        {canManage && (
                                            <button
                                                type="button"
                                                onClick={() => void deleteProduct(product)}
                                                disabled={deletingId !== null}
                                                className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {deletingId === product.id
                                                    ? "Deleting..."
                                                    : "Delete Product"}
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {product.description && (
                                    <p className="mt-3 text-sm text-neutral-600">
                                        {product.description}
                                    </p>
                                )}

                                <div className="mt-4 rounded-xl bg-neutral-50 p-4">
                                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                                        Available Stock
                                    </p>

                                    {product.variants.length === 0 ? (
                                        <p className="text-sm text-neutral-500">
                                            No product variants available.
                                        </p>
                                    ) : (
                                        <>
                                            {(["CHIBHDA", "RAJKOT"] as const).map((locationCode) => {
                                                const cartons = product.variants.reduce(
                                                    (total, variant) =>
                                                        total +
                                                        (variant.inventoryBalances || [])
                                                            .filter(
                                                                (balance) =>
                                                                    balance.location.code === locationCode
                                                            )
                                                            .reduce(
                                                                (sum, balance) =>
                                                                    sum + balance.cartonsOnHand,
                                                                0
                                                            ),
                                                    0
                                                );

                                                const locationLabel =
                                                    locationCode === "CHIBHDA"
                                                        ? "Chibhda Factory"
                                                        : "Rajkot HQ";

                                                return (
                                                    <div
                                                        key={locationCode}
                                                        className="flex items-center justify-between gap-3 py-1.5 text-sm"
                                                    >
                                                        <span className="text-neutral-600">
                                                            {locationLabel}
                                                        </span>
                                                        <strong>
                                                            {cartons.toLocaleString("en-IN")} Cartons
                                                        </strong>
                                                    </div>
                                                );
                                            })}

                                            <div className="mt-2 flex items-center justify-between border-t border-neutral-200 pt-3">
                                                <span className="text-sm font-semibold">
                                                    Total Available Stock
                                                </span>
                                                <strong className="text-lg text-[#f60293]">
                                                    {product.variants
                                                        .reduce(
                                                            (total, variant) =>
                                                                total +
                                                                (variant.inventoryBalances || []).reduce(
                                                                    (sum, balance) =>
                                                                        sum + balance.cartonsOnHand,
                                                                    0
                                                                ),
                                                            0
                                                        )
                                                        .toLocaleString("en-IN")} Cartons
                                                </strong>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="mt-4 space-y-2 border-t border-neutral-100 pt-4">
                                    {product.variants.map((variant) => (
                                        <div
                                            key={variant.id}
                                            className="flex flex-wrap justify-between gap-2 text-sm"
                                        >
                                            <span>
                                                <strong>{variant.bottleSize}</strong>
                                                <span className="ml-2 text-neutral-500">
                                                    {variant.sku}
                                                </span>
                                            </span>
                                            <span className="text-neutral-600">
                                                {variant.packingConfigurations[0]
                                                    ?.bottlesPerCarton ?? "—"} bottles/carton
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}
