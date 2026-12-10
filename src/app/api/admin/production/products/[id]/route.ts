
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

async function requireAdmin() {
    const user = await getCurrentUser();

    if (!user) {
        return {
            user: null,
            response: NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            ),
        };
    }

    if (user.role !== "ADMIN") {
        return {
            user: null,
            response: NextResponse.json(
                {
                    success: false,
                    message: "Only Main Admin can manage products.",
                },
                { status: 403 }
            ),
        };
    }

    return { user, response: null };
}

// GET: Get one product.
export async function GET(_req: Request, context: RouteContext) {
    try {
        const auth = await requireAdmin();
        if (auth.response) return auth.response;

        const { id } = await context.params;

        const product = await prisma.product.findUnique({
            where: { id },
            include: {
                customer: true,
                variants: {
                    orderBy: { createdAt: "asc" },
                    include: {
                        packingConfigurations: {
                            orderBy: { version: "desc" },
                        },
                    },
                },
            },
        });

        if (!product) {
            return NextResponse.json(
                { success: false, message: "Product not found." },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, product });
    } catch (error) {
        console.error("Product GET error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to load product." },
            { status: 500 }
        );
    }
}

// PUT: Update product details.
export async function PUT(req: Request, context: RouteContext) {
    try {
        const auth = await requireAdmin();
        if (auth.response) return auth.response;

        const { id } = await context.params;
        const body = await req.json();

        const existing = await prisma.product.findUnique({
            where: { id },
        });

        if (!existing) {
            return NextResponse.json(
                { success: false, message: "Product not found." },
                { status: 404 }
            );
        }

        const name = String(body.name ?? existing.name).trim();
        const brand = String(body.brand ?? existing.brand ?? "").trim();

        const description =
            body.description === undefined
                ? existing.description
                : String(body.description).trim() || null;

        const imageUrl =
            body.imageUrl === undefined
                ? existing.imageUrl
                : String(body.imageUrl).trim() || null;

        const productType =
            body.productType ?? existing.productType;

        const customerId =
            body.customerId === undefined
                ? existing.customerId
                : String(body.customerId).trim() || null;

        if (!name || name.length > 150) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Product name is required and must be under 150 characters.",
                },
                { status: 400 }
            );
        }

        if (brand.length > 100) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Brand must be under 100 characters.",
                },
                { status: 400 }
            );
        }

        if (description && description.length > 2000) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Description cannot exceed 2000 characters.",
                },
                { status: 400 }
            );
        }

        if (
            productType !== "REGULAR" &&
            productType !== "CUSTOM"
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid product type." },
                { status: 400 }
            );
        }

        if (productType === "CUSTOM" && !customerId) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Select a customer for a custom product.",
                },
                { status: 400 }
            );
        }

        if (customerId) {
            const customer = await prisma.customer.findUnique({
                where: { id: customerId },
            });

            if (!customer || !customer.isActive) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Customer not found or inactive.",
                    },
                    { status: 400 }
                );
            }
        }

        const product = await prisma.product.update({
            where: { id },
            data: {
                name,
                brand: brand || null,
                productType,
                customerId,
                description,
                imageUrl,
            },
            include: {
                customer: true,
                variants: {
                    orderBy: { createdAt: "asc" },
                    include: {
                        packingConfigurations: {
                            orderBy: { version: "desc" },
                        },
                    },
                },
            },
        });

        return NextResponse.json({
            success: true,
            message: "Product updated successfully.",
            product,
        });
    } catch (error) {
        console.error("Product PUT error:", error);

        return NextResponse.json(
            { success: false, message: "Unable to update product." },
            { status: 500 }
        );
    }
}

// PATCH: Activate or deactivate a product.
export async function PATCH(req: Request, context: RouteContext) {
    try {
        const auth = await requireAdmin();
        if (auth.response) return auth.response;

        const { id } = await context.params;
        const body = await req.json();

        if (typeof body.isActive !== "boolean") {
            return NextResponse.json(
                {
                    success: false,
                    message: "isActive must be true or false.",
                },
                { status: 400 }
            );
        }

        const existing = await prisma.product.findUnique({
            where: { id },
        });

        if (!existing) {
            return NextResponse.json(
                { success: false, message: "Product not found." },
                { status: 404 }
            );
        }

        const product = await prisma.product.update({
            where: { id },
            data: { isActive: body.isActive },
        });

        return NextResponse.json({
            success: true,
            message: body.isActive
                ? "Product activated successfully."
                : "Product deactivated successfully.",
            product,
        });
    } catch (error) {
        console.error("Product PATCH error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to change product status.",
            },
            { status: 500 }
        );
    }
}

// DELETE: Permanently delete product and its linked records.
export async function DELETE(
    _request: Request,
    context: RouteContext
) {
    try {
        const auth = await requireAdmin();
        if (auth.response) return auth.response;

        const user = auth.user!;
        const { id } = await context.params;

        const result = await prisma.$transaction(async (tx) => {
            const product = await tx.product.findUnique({
                where: { id },
                include: {
                    variants: {
                        select: {
                            id: true,
                            sku: true,
                            bottleSize: true,
                        },
                    },
                },
            });

            if (!product) {
                throw new Error("PRODUCT_NOT_FOUND");
            }

            const variantIds = product.variants.map(
                (variant) => variant.id
            );

            if (variantIds.length > 0) {
                // Delete all records linked to product variants.
                await tx.packingConfiguration.deleteMany({
                    where: {
                        variantId: { in: variantIds },
                    },
                });

                await tx.inventoryBalance.deleteMany({
                    where: {
                        variantId: { in: variantIds },
                    },
                });

                await tx.productionEntry.deleteMany({
                    where: {
                        variantId: { in: variantIds },
                    },
                });

                await tx.salesEntry.deleteMany({
                    where: {
                        variantId: { in: variantIds },
                    },
                });

                await tx.stockTransfer.deleteMany({
                    where: {
                        variantId: { in: variantIds },
                    },
                });

                await tx.stockMovement.deleteMany({
                    where: {
                        variantId: { in: variantIds },
                    },
                });

                await tx.dailyClosing.deleteMany({
                    where: {
                        variantId: { in: variantIds },
                    },
                });
            }

            // Delete variants.
            await tx.productVariant.deleteMany({
                where: { productId: id },
            });

            // Delete product.
            await tx.product.delete({
                where: { id },
            });

            // Keep an audit record of the deletion.
            await tx.auditLog.create({
                data: {
                    userId: user.id,
                    action: "DELETE",
                    entityType: "Product",
                    entityId: id,
                    beforeData: {
                        name: product.name,
                        brand: product.brand,
                        productType: product.productType,
                        variants: product.variants,
                    },
                },
            });

            return {
                name: product.name,
            };
        });

        return NextResponse.json({
            success: true,
            message: `${result.name} deleted successfully.`,
        });
    } catch (error) {
        console.error("DELETE PRODUCT ERROR:", error);

        if (
            error instanceof Error &&
            error.message === "PRODUCT_NOT_FOUND"
        ) {
            return NextResponse.json(
                { success: false, message: "Product not found." },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                success: false,
                message: "Unable to delete product.",
            },
            { status: 500 }
        );
    }
}
