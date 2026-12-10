
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET: Load production data for all authorized users.

export async function GET() {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const staffLocationCode =
            user.role === "CHIBHDA_STAFF"
                ? "CHIBHDA"
                : user.role === "RAJKOT_STAFF"
                    ? "RAJKOT"
                    : "";

        if (
            user.role !== "ADMIN" &&
            user.role !== "PRODUCTION_VIEWER" &&
            !staffLocationCode
        ) {
            return NextResponse.json(
                { success: false, message: "You do not have permission." },
                { status: 403 }
            );
        }

        const locations = await prisma.location.findMany({
            where: {
                isActive: true,
                ...(staffLocationCode
                    ? { code: staffLocationCode }
                    : {}),
            },
            orderBy: { name: "asc" },
        });

        const locationIds = locations.map((location) => location.id);

        const [products, balances, entries] = await Promise.all([
            prisma.product.findMany({
                where: { isActive: true },
                include: {
                    customer: true,
                    variants: {
                        where: { isActive: true },
                        include: {
                            packingConfigurations: {
                                where: { isActive: true },
                                orderBy: { version: "desc" },
                                take: 1,
                            },
                        },
                    },
                },
                orderBy: { name: "asc" },
            }),

            prisma.inventoryBalance.findMany({
                where: {
                    locationId: { in: locationIds },
                },
                include: {
                    location: true,
                    variant: {
                        include: {
                            product: true,
                        },
                    },
                },
                orderBy: { updatedAt: "desc" },
            }),

            prisma.productionEntry.findMany({
                where: {
                    locationId: { in: locationIds },
                },
                take: 100,
                include: {
                    location: true,
                    variant: {
                        include: {
                            product: true,
                        },
                    },
                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            username: true,
                        },
                    },
                },
                orderBy: [
                    { productionDate: "desc" },
                    { createdAt: "desc" },
                ],
            }),
        ]);

        return NextResponse.json({
            success: true,
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
            },
            locations,
            products,
            balances,
            entries,
        });
    } catch (error) {
        console.error("Production GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to load production data.",
            },
            { status: 500 }
        );
    }
}


// POST: Save production entry and update inventory atomically.
export async function POST(req: Request) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (user.role === "PRODUCTION_VIEWER") {
            return NextResponse.json(
                {
                    success: false,
                    message: "You have view-only access.",
                },
                { status: 403 }
            );
        }

        let body;

        try {
            body = await req.json();
        } catch {
            return NextResponse.json(
                { success: false, message: "Invalid request data." },
                { status: 400 }
            );
        }

        const variantId = String(body.variantId || "").trim();
        const quantityCartons = Number(body.quantityCartons);
        const notes = String(body.notes || "").trim();

        if (
            !variantId ||
            !Number.isSafeInteger(quantityCartons) ||
            quantityCartons <= 0 ||
            quantityCartons > 100000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Select a product and enter a valid carton quantity.",
                },
                { status: 400 }
            );
        }

        if (notes.length > 500) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Notes cannot exceed 500 characters.",
                },
                { status: 400 }
            );
        }

        // Determine location using the logged-in user's role.
        let locationCode: "CHIBHDA" | "RAJKOT";

        if (user.role === "CHIBHDA_STAFF") {
            locationCode = "CHIBHDA";
        } else if (user.role === "RAJKOT_STAFF") {
            locationCode = "RAJKOT";
        } else if (user.role === "ADMIN") {
            if (
                body.locationCode !== "CHIBHDA" &&
                body.locationCode !== "RAJKOT"
            ) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Select a valid production location.",
                    },
                    { status: 400 }
                );
            }

            locationCode = body.locationCode;
        } else {
            return NextResponse.json(
                {
                    success: false,
                    message: "You do not have permission.",
                },
                { status: 403 }
            );
        }

        // Validate production date.
        const dateString = body.productionDate
            ? String(body.productionDate)
            : new Date().toLocaleDateString("en-CA", {
                timeZone: "Asia/Kolkata",
            });

        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
            return NextResponse.json(
                { success: false, message: "Invalid production date." },
                { status: 400 }
            );
        }

        const productionDate = new Date(
            `${dateString}T00:00:00.000Z`
        );

        if (
            Number.isNaN(productionDate.getTime()) ||
            productionDate.toISOString().slice(0, 10) !== dateString
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid production date." },
                { status: 400 }
            );
        }

        const today = new Date().toLocaleDateString("en-CA", {
            timeZone: "Asia/Kolkata",
        });

        if (dateString > today) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Future production dates are not allowed.",
                },
                { status: 400 }
            );
        }

        // Find selected location.
        const location = await prisma.location.findUnique({
            where: { code: locationCode },
        });

        if (!location || !location.isActive) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Production location is not configured.",
                },
                { status: 400 }
            );
        }

        // Find product variant and its active packing configuration.
        const variant = await prisma.productVariant.findUnique({
            where: { id: variantId },
            include: {
                product: true,
                packingConfigurations: {
                    where: { isActive: true },
                    orderBy: { version: "desc" },
                    take: 1,
                },
            },
        });

        if (
            !variant ||
            !variant.isActive ||
            !variant.product.isActive
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Product variant not found or inactive.",
                },
                { status: 404 }
            );
        }

        const packing = variant.packingConfigurations[0];

        if (!packing || packing.bottlesPerCarton <= 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Packing configuration is missing for this product.",
                },
                { status: 400 }
            );
        }

        // IMPORTANT: All three database operations run in one transaction.
        const result = await prisma.$transaction(async (tx) => {
            const now = new Date();

            // 1. Create production entry.
            const entry = await tx.productionEntry.create({
                data: {
                    locationId: location.id,
                    variantId: variant.id,
                    quantityCartons,
                    bottlesPerCartonSnapshot: packing.bottlesPerCarton,
                    productionDate,
                    notes: notes || null,
                    createdById: user.id,
                    createdAt: now,

                },
            });

            // 2. Update location stock.
            const balance = await tx.inventoryBalance.upsert({
                where: {
                    locationId_variantId: {
                        locationId: location.id,
                        variantId: variant.id,
                    },
                },
                create: {
                    locationId: location.id,
                    variantId: variant.id,
                    cartonsOnHand: quantityCartons,
                },
                update: {
                    cartonsOnHand: {
                        increment: quantityCartons,
                    },
                },
            });

            // 3. Create stock movement history.
            await tx.stockMovement.create({
                data: {
                    locationId: location.id,
                    variantId: variant.id,
                    movementType: "PRODUCTION",
                    quantityChange: quantityCartons,
                    bottlesPerCartonSnapshot: packing.bottlesPerCarton,
                    referenceType: "PRODUCTION",
                    referenceId: entry.id,
                    notes: notes || "Production entry",
                    createdById: user.id,
                },
            });

            return {
                entry,
                balance,
            };
        });

        return NextResponse.json(
            {
                success: true,
                message: "Production entry saved and stock updated successfully.",
                entry: result.entry,
                balance: result.balance,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Production POST error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to save production entry. Please check server logs.",
            },
            { status: 500 }
        );
    }
}
