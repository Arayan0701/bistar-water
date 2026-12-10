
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
                { success: false, message: "View-only users cannot add sales" },
                { status: 403 }
            );
        }

        const body = await request.json();

        const variantId =
            typeof body.variantId === "string" ? body.variantId.trim() : "";

        const quantityCartons = Number(body.quantityCartons);

        const customerName =
            typeof body.customerName === "string"
                ? body.customerName.trim()
                : "";

        const invoiceNumber =
            typeof body.invoiceNumber === "string"
                ? body.invoiceNumber.trim()
                : "";

        const notes =
            typeof body.notes === "string" ? body.notes.trim() : "";

        if (!variantId) {
            return NextResponse.json(
                { success: false, message: "Product variant is required" },
                { status: 400 }
            );
        }

        if (
            !Number.isSafeInteger(quantityCartons) ||
            quantityCartons <= 0 ||
            quantityCartons > 100000
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid carton quantity" },
                { status: 400 }
            );
        }

        if (
            customerName.length > 150 ||
            invoiceNumber.length > 100 ||
            notes.length > 500
        ) {
            return NextResponse.json(
                { success: false, message: "One or more fields are too long" },
                { status: 400 }
            );
        }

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
                    { success: false, message: "Select a valid location" },
                    { status: 400 }
                );
            }

            locationCode = body.locationCode;
        } else {
            return NextResponse.json(
                { success: false, message: "You do not have permission" },
                { status: 403 }
            );
        }

        const saleDateInput =
            typeof body.saleDate === "string" ? body.saleDate : "";

        if (!/^\d{4}-\d{2}-\d{2}$/.test(saleDateInput)) {
            return NextResponse.json(
                { success: false, message: "Invalid sale date" },
                { status: 400 }
            );
        }

        const saleDate = new Date(`${saleDateInput}T00:00:00.000Z`);

        if (
            Number.isNaN(saleDate.getTime()) ||
            saleDate.toISOString().slice(0, 10) !== saleDateInput
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid sale date" },
                { status: 400 }
            );
        }

        const tomorrow = new Date();
        tomorrow.setUTCHours(0, 0, 0, 0);
        tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

        if (saleDate >= tomorrow) {
            return NextResponse.json(
                { success: false, message: "Future sales are not allowed" },
                { status: 400 }
            );
        }

        const result = await prisma.$transaction(async (tx) => {
            const location = await tx.location.findUnique({
                where: { code: locationCode },
            });

            if (!location || !location.isActive) {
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

            const balance = await tx.inventoryBalance.findUnique({
                where: {
                    locationId_variantId: {
                        locationId: location.id,
                        variantId,
                    },
                },
            });

            if (!balance) {
                throw new Error("INVENTORY_BALANCE_NOT_FOUND");
            }

            // Atomic stock deduction prevents overselling during concurrent requests.
            const deduction = await tx.inventoryBalance.updateMany({
                where: {
                    locationId: location.id,
                    variantId,
                    cartonsOnHand: { gte: quantityCartons },
                },
                data: {
                    cartonsOnHand: { decrement: quantityCartons },
                },
            });

            if (deduction.count !== 1) {
                throw new Error("INSUFFICIENT_STOCK");
            }

            const bottlesPerCarton =
                variant.packingConfigurations[0].bottlesPerCarton;

            const sale = await tx.salesEntry.create({
                data: {
                    locationId: location.id,
                    variantId,
                    quantityCartons,
                    bottlesPerCartonSnapshot: bottlesPerCarton,
                    saleDate,
                    customerName: customerName || null,
                    invoiceNumber: invoiceNumber || null,
                    notes: notes || null,
                    createdById: user.id,
                },
            });

            await tx.stockMovement.create({
                data: {
                    locationId: location.id,
                    variantId,
                    movementType: "SALE",
                    quantityChange: -quantityCartons,
                    bottlesPerCartonSnapshot: bottlesPerCarton,
                    referenceType: "SALES_ENTRY",
                    referenceId: sale.id,
                    notes: `Sale recorded${invoiceNumber ? ` - Invoice: ${invoiceNumber}` : ""}`,
                    createdById: user.id,
                },
            });

            await tx.auditLog.create({
                data: {
                    userId: user.id,
                    action: "CREATE",
                    entityType: "SalesEntry",
                    entityId: sale.id,
                    afterData: {
                        locationCode,
                        variantId,
                        quantityCartons,
                        saleDate: saleDateInput,
                        customerName: customerName || null,
                        invoiceNumber: invoiceNumber || null,
                    },
                },
            });

            const updatedBalance = await tx.inventoryBalance.findUnique({
                where: {
                    locationId_variantId: {
                        locationId: location.id,
                        variantId,
                    },
                },
            });

            return { sale, balance: updatedBalance };
        });

        return NextResponse.json({
            success: true,
            message: "Sale recorded and stock updated successfully",
            ...result,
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
                    { success: false, message: "Active product variant or packing configuration not found" },
                    { status: 404 }
                );
            }

            if (error.message === "INVENTORY_BALANCE_NOT_FOUND") {
                return NextResponse.json(
                    { success: false, message: "Inventory balance not found. Please initialize stock first." },
                    { status: 404 }
                );
            }

            if (error.message === "INSUFFICIENT_STOCK") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Insufficient stock. Sale cannot be recorded.",
                    },
                    { status: 400 }
                );
            }
        }

        console.error("Sales entry error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to record sale" },
            { status: 500 }
        );
    }
}
