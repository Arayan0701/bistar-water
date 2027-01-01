
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_VARIANTS = 30;

type VariantInput = {
    sku?: unknown;
    bottleSize?: unknown;
    bottlesPerCarton?: unknown;
    description?: unknown;
};

function errorResponse(message: string, status: number) {
    return NextResponse.json(
        { success: false, message },
        { status }
    );
}

// GET: All authenticated users can view products.
export async function GET() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return errorResponse("Unauthorized", 401);
        }

        const isMainAdmin = user.role === "ADMIN";

        const [products, latestClosings] = await Promise.all([
            prisma.product.findMany({
                where: isMainAdmin ? {} : { isActive: true },
                include: {
                    customer: true,
                    variants: {
                        where: isMainAdmin ? {} : { isActive: true },
                        include: {
                            packingConfigurations: {
                                where: isMainAdmin ? {} : { isActive: true },
                                orderBy: { version: "desc" },
                                take: 1,
                            },
                            inventoryBalances: {
                                include: {
                                    location: true,
                                },
                            },
                        },
                        orderBy: { createdAt: "asc" },
                    },
                },
                orderBy: { createdAt: "desc" },
            }),

            prisma.dailyClosing.findMany({
                where: {
                    isFinalized: true,
                },
                select: {
                    variantId: true,
                    closingCartons: true,
                    closingDate: true,
                    updatedAt: true,
                    location: {
                        select: {
                            code: true,
                            name: true,
                        },
                    },
                },
                orderBy: [
                    { closingDate: "desc" },
                    { updatedAt: "desc" },
                ],
            }),
        ]);

        // Store the latest finalized closing for each variant and location.
        const latestStock = new Map<
            string,
            {
                cartonsOnHand: number;
                location: {
                    code: string;
                    name: string;
                };
            }
        >();

        for (const closing of latestClosings) {
            const key = `${closing.variantId}::${closing.location.code}`;

            if (!latestStock.has(key)) {
                latestStock.set(key, {
                    cartonsOnHand: closing.closingCartons,
                    location: closing.location,
                });
            }
        }

        // Prefer latest finalized Daily Closing.
        // Use InventoryBalance only when no finalized closing exists.
        const productsWithStock = products.map((product) => ({
            ...product,
            variants: product.variants.map((variant) => ({
                ...variant,
                inventoryBalances: (
                    ["CHIBHDA", "RAJKOT"] as const
                ).flatMap((locationCode) => {
                    const key = `${variant.id}::${locationCode}`;
                    const closingStock = latestStock.get(key);

                    if (closingStock) {
                        return [closingStock];
                    }

                    const existingBalance =
                        variant.inventoryBalances.find(
                            (balance) =>
                                balance.location.code === locationCode
                        );

                    return existingBalance ? [existingBalance] : [];
                }),
            })),
        }));

        return NextResponse.json({
            success: true,
            products: productsWithStock,
        });
    } catch (error) {
        console.error("Products GET error:", error);
        return errorResponse("Unable to fetch products.", 500);
    }
}

// POST: Only Main Admin can create products.
export async function POST(req: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return errorResponse("Unauthorized", 401);
        }

        if (user.role !== "ADMIN") {
            return errorResponse(
                "Only Main Admin can manage products.",
                403
            );
        }

        let body: Record<string, unknown>;

        try {
            body = await req.json();
        } catch {
            return errorResponse("Invalid JSON request.", 400);
        }

        const name = String(body.name || "").trim();
        const brand = String(body.brand || "").trim();
        const productType = String(body.productType || "REGULAR");
        const customerId = body.customerId
            ? String(body.customerId).trim()
            : null;
        const imageUrl = body.imageUrl
            ? String(body.imageUrl).trim()
            : null;
        const description = body.description
            ? String(body.description).trim()
            : null;

        if (!name) {
            return errorResponse("Product name is required.", 400);
        }

        if (name.length > 150 || brand.length > 100) {
            return errorResponse("Product name or brand is too long.", 400);
        }

        if (!["REGULAR", "CUSTOM"].includes(productType)) {
            return errorResponse("Invalid product type.", 400);
        }

        if (productType === "CUSTOM" && !customerId) {
            return errorResponse(
                "Select a customer for custom products.",
                400
            );
        }

        if (productType === "REGULAR" && customerId) {
            return errorResponse(
                "Regular products cannot be assigned to a customer.",
                400
            );
        }

        if (
            (imageUrl && imageUrl.length > 1000) ||
            (description && description.length > 2000)
        ) {
            return errorResponse(
                "Image URL or description is too long.",
                400
            );
        }

        if (
            imageUrl &&
            !imageUrl.startsWith("/") &&
            !imageUrl.startsWith("https://")
        ) {
            return errorResponse(
                "Image URL must be a local path or HTTPS URL.",
                400
            );
        }

        if (!Array.isArray(body.variants) || body.variants.length === 0) {
            return errorResponse(
                "Add at least one product variant.",
                400
            );
        }

        if (body.variants.length > MAX_VARIANTS) {
            return errorResponse(
                `Maximum ${MAX_VARIANTS} variants are allowed per product.`,
                400
            );
        }

        if (customerId) {
            const customer = await prisma.customer.findUnique({
                where: { id: customerId },
                select: { id: true, isActive: true },
            });

            if (!customer || !customer.isActive) {
                return errorResponse(
                    "Customer not found or inactive.",
                    400
                );
            }
        }

        const normalizedVariants = (
            body.variants as VariantInput[]
        ).map((item) => ({
            sku: String(item.sku || "").trim().toUpperCase(),
            bottleSize: String(item.bottleSize || "").trim(),
            bottlesPerCarton: Number(item.bottlesPerCarton),
            description: item.description
                ? String(item.description).trim()
                : null,
        }));

        for (const variant of normalizedVariants) {
            if (
                !variant.sku ||
                !variant.bottleSize ||
                !Number.isSafeInteger(variant.bottlesPerCarton) ||
                variant.bottlesPerCarton <= 0 ||
                variant.bottlesPerCarton > 10000
            ) {
                return errorResponse(
                    "Every variant needs a valid SKU, bottle size and packing quantity.",
                    400
                );
            }

            if (
                variant.sku.length > 80 ||
                variant.bottleSize.length > 50 ||
                (variant.description && variant.description.length > 500)
            ) {
                return errorResponse(
                    "SKU, bottle size or variant description is too long.",
                    400
                );
            }
        }

        const skus = normalizedVariants.map((v) => v.sku);

        if (new Set(skus).size !== skus.length) {
            return errorResponse(
                "Duplicate SKU found in variants.",
                400
            );
        }

        const existingSku = await prisma.productVariant.findFirst({
            where: { sku: { in: skus } },
            select: { sku: true },
        });

        if (existingSku) {
            return errorResponse(
                `SKU ${existingSku.sku} already exists.`,
                409
            );
        }

        // Both locations must exist before a product can be created.
        const locations = await prisma.location.findMany({
            where: {
                code: {
                    in: ["CHIBHDA", "RAJKOT"],
                },
                isActive: true,
            },
            select: {
                id: true,
                code: true,
            },
        });

        const chibhda = locations.find(
            (location) => location.code === "CHIBHDA"
        );

        const rajkot = locations.find(
            (location) => location.code === "RAJKOT"
        );

        if (!chibhda || !rajkot) {
            return errorResponse(
                "Chibhda Factory or Rajkot HQ location is missing. Please initialize locations first.",
                500
            );
        }

        const product = await prisma.$transaction(async (tx) => {
            const createdProduct = await tx.product.create({
                data: {
                    name,
                    brand: brand || null,
                    productType: productType as "REGULAR" | "CUSTOM",
                    customerId,
                    imageUrl,
                    description,
                    variants: {
                        create: normalizedVariants.map((variant) => ({
                            sku: variant.sku,
                            bottleSize: variant.bottleSize,
                            description: variant.description,
                            packingConfigurations: {
                                create: {
                                    version: 1,
                                    bottlesPerCarton: variant.bottlesPerCarton,
                                    isActive: true,
                                },
                            },
                        })),
                    },
                },
                include: {
                    customer: true,
                    variants: {
                        include: {
                            packingConfigurations: true,
                        },
                    },
                },
            });

            // Initialize zero stock at both locations for every variant.
            for (const variant of createdProduct.variants) {
                await tx.inventoryBalance.createMany({
                    data: [
                        {
                            locationId: chibhda.id,
                            variantId: variant.id,
                            cartonsOnHand: 0,
                        },
                        {
                            locationId: rajkot.id,
                            variantId: variant.id,
                            cartonsOnHand: 0,
                        },
                    ],
                });
            }

            return createdProduct;
        });

        return NextResponse.json(
            {
                success: true,
                message: "Product created successfully.",
                product,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Products POST error:", error);

        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return errorResponse(
                "This SKU already exists. Please use a unique SKU.",
                409
            );
        }

        return errorResponse("Unable to create product.", 500);
    }
}
