
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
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
                { success: false, message: "View-only access" },
                { status: 403 }
            );
        }

        const body = await request.json();

        const variantId =
            typeof body.variantId === "string" ? body.variantId.trim() : "";

        const quantity = Number(body.dispatchedCartons);

        const notes =
            typeof body.notes === "string" ? body.notes.trim() : "";

        if (!variantId) {
            return NextResponse.json(
                { success: false, message: "Product is required" },
                { status: 400 }
            );
        }

        if (
            !Number.isSafeInteger(quantity) ||
            quantity <= 0 ||
            quantity > 100000
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid carton quantity" },
                { status: 400 }
            );
        }

        if (notes.length > 500) {
            return NextResponse.json(
                { success: false, message: "Notes cannot exceed 500 characters" },
                { status: 400 }
            );
        }

        // Only Chibhda staff or Admin can dispatch.
        if (
            user.role !== "ADMIN" &&
            user.role !== "CHIBHDA_STAFF"
        ) {
            return NextResponse.json(
                { success: false, message: "Only Chibhda staff can dispatch stock" },
                { status: 403 }
            );
        }

        const result = await prisma.$transaction(async (tx) => {
            const fromLocation = await tx.location.findUnique({
                where: { code: "CHIBHDA" },
            });

            const toLocation = await tx.location.findUnique({
                where: { code: "RAJKOT" },
            });

            if (!fromLocation?.isActive || !toLocation?.isActive) {
                throw new Error("LOCATION_NOT_FOUND");
            }

            const variant = await tx.productVariant.findFirst({
                where: {
                    id: variantId,
                    isActive: true,
                    product: { isActive: true },
                },
                include: {
                    packingConfigurations: {
                        where: { isActive: true },
                        orderBy: { version: "desc" },
                        take: 1,
                    },
                },
            });

            if (!variant || !variant.packingConfigurations[0]) {
                throw new Error("VARIANT_NOT_FOUND");
            }

            // Atomically deduct dispatched cartons.
            const deduction = await tx.inventoryBalance.updateMany({
                where: {
                    locationId: fromLocation.id,
                    variantId,
                    cartonsOnHand: { gte: quantity },
                },
                data: {
                    cartonsOnHand: { decrement: quantity },
                },
            });

            if (deduction.count !== 1) {
                throw new Error("INSUFFICIENT_STOCK");
            }

            const transferNumber =
                `TR-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

            const transfer = await tx.stockTransfer.create({
                data: {
                    transferNumber,
                    variantId,
                    fromLocationId: fromLocation.id,
                    toLocationId: toLocation.id,
                    dispatchedCartons: quantity,
                    bottlesPerCartonSnapshot:
                        variant.packingConfigurations[0].bottlesPerCarton,
                    status: "DISPATCHED",
                    dispatchedById: user.id,
                },
            });

            await tx.stockMovement.create({
                data: {
                    locationId: fromLocation.id,
                    variantId,
                    movementType: "TRANSFER_OUT",
                    quantityChange: -quantity,
                    bottlesPerCartonSnapshot:
                        transfer.bottlesPerCartonSnapshot,
                    referenceType: "STOCK_TRANSFER",
                    referenceId: transfer.id,
                    notes: `Dispatched to Rajkot. ${notes}`,
                    createdById: user.id,
                },
            });

            await tx.auditLog.create({
                data: {
                    userId: user.id,
                    action: "CREATE",
                    entityType: "StockTransfer",
                    entityId: transfer.id,
                    afterData: {
                        transferNumber,
                        dispatchedCartons: quantity,
                        from: "CHIBHDA",
                        to: "RAJKOT",
                    },
                },
            });

            return transfer;
        });

        return NextResponse.json({
            success: true,
            message: "Stock dispatched successfully",
            transfer: result,
        });
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === "LOCATION_NOT_FOUND") {
                return NextResponse.json(
                    { success: false, message: "Location not found" },
                    { status: 404 }
                );
            }

            if (error.message === "VARIANT_NOT_FOUND") {
                return NextResponse.json(
                    { success: false, message: "Product variant not found" },
                    { status: 404 }
                );
            }

            if (error.message === "INSUFFICIENT_STOCK") {
                return NextResponse.json(
                    { success: false, message: "Insufficient Chibhda stock" },
                    { status: 400 }
                );
            }
        }

        console.error("Transfer dispatch error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to dispatch stock" },
            { status: 500 }
        );
    }
}
