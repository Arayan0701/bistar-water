
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function parseDate(value: string | null): Date | null {
    if (!value) return null;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        return null;
    }

    return date;
}

function addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setUTCDate(result.getUTCDate() + days);
    return result;
}

export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        // Staff can access only their assigned location.
        const staffLocationCode =
            user.role === "CHIBHDA_STAFF"
                ? "CHIBHDA"
                : user.role === "RAJKOT_STAFF"
                    ? "RAJKOT"
                    : null;

        const dateParam = request.nextUrl.searchParams.get("date");

        const selectedDate = dateParam
            ? parseDate(dateParam)
            : (() => {
                const today = new Date();
                return new Date(
                    Date.UTC(
                        today.getFullYear(),
                        today.getMonth(),
                        today.getDate()
                    )
                );
            })();

        if (!selectedDate) {
            return NextResponse.json(
                { success: false, message: "Invalid date. Use YYYY-MM-DD." },
                { status: 400 }
            );
        }

        const nextDate = addDays(selectedDate, 1);

        // Fetch only locations the user is allowed to see.
        const locations = await prisma.location.findMany({
            where: {
                isActive: true,
                ...(staffLocationCode
                    ? { code: staffLocationCode }
                    : {}),
            },
            orderBy: { name: "asc" },
        });

        if (staffLocationCode && locations.length === 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Your assigned location was not found.",
                },
                { status: 403 }
            );
        }

        const locationIds = locations.map((location) => location.id);

        const locationFilter = staffLocationCode
            ? { locationId: { in: locationIds } }
            : {};

        // Staff can see only transfers involving their own location.
        const transferLocationFilter = staffLocationCode
            ? {
                OR: [
                    { fromLocationId: { in: locationIds } },
                    { toLocationId: { in: locationIds } },
                ],
            }
            : {};
        const totalVariants = await prisma.productVariant.count();
        const activeVariants = await prisma.productVariant.count({
            where: {
                isActive: true,
                product: {
                    isActive: true,
                },
            },
        });

        console.log("TOTAL PRISMA VARIANTS:", totalVariants);
        console.log("ACTIVE PRISMA VARIANTS:", activeVariants);

        const [
            variants,
            balances,
            closings,
            productionEntries,
            salesEntries,
            transfers,
        ] = await Promise.all([
            prisma.productVariant.findMany({
                where: {
                    isActive: true,
                    product: { isActive: true },
                },

                include: {
                    product: {
                        include: { customer: true },
                    },
                    packingConfigurations: {
                        where: { isActive: true },
                        orderBy: { version: "desc" },
                        take: 1,
                    },
                },
                orderBy: { product: { name: "asc" } },
            }),


            prisma.inventoryBalance.findMany({
                where: locationFilter,
                include: {
                    location: true,
                    variant: {
                        include: {
                            product: true,
                        },
                    },
                },
            }),

            prisma.dailyClosing.findMany({
                where: {
                    closingDate: selectedDate,
                    ...locationFilter,
                },
                include: {
                    location: true,
                    variant: {
                        include: { product: true },
                    },
                },
            }),

            prisma.productionEntry.findMany({
                where: {
                    productionDate: {
                        gte: selectedDate,
                        lt: nextDate,
                    },
                    ...locationFilter,
                },
                include: {
                    location: true,
                    variant: {
                        include: { product: true },
                    },
                    createdBy: {
                        select: { id: true, name: true },
                    },
                },
                orderBy: { createdAt: "desc" },
            }),

            prisma.salesEntry.findMany({
                where: {
                    saleDate: {
                        gte: selectedDate,
                        lt: nextDate,
                    },
                    ...locationFilter,
                },
                include: {
                    location: true,
                    variant: {
                        include: { product: true },
                    },
                    createdBy: {
                        select: { id: true, name: true },
                    },
                },
                orderBy: { createdAt: "desc" },
            }),

            prisma.stockTransfer.findMany({
                where: {
                    AND: [
                        transferLocationFilter,
                        {
                            OR: [
                                {
                                    dispatchDate: {
                                        gte: selectedDate,
                                        lt: nextDate,
                                    },
                                },
                                {
                                    receiptDate: {
                                        gte: selectedDate,
                                        lt: nextDate,
                                    },
                                },
                                {
                                    status: "MISMATCH_PENDING",
                                },
                            ],
                        },
                    ],
                },
                include: {
                    variant: {
                        include: { product: true },
                    },
                    fromLocation: true,
                    toLocation: true,
                    dispatchedBy: {
                        select: { id: true, name: true },
                    },
                    receivedBy: {
                        select: { id: true, name: true },
                    },
                },
                orderBy: { dispatchDate: "desc" },
            }),
        ]);

        console.log("DASHBOARD VARIANT COUNT:", variants.length);
        console.log("DASHBOARD PRODUCT NAMES:", variants.map((v) => v.product.name));
        const locationSummary = locations.map((location) => {
            const locationBalances = balances.filter(
                (balance) => balance.locationId === location.id
            );

            const locationClosings = closings.filter(
                (closing) => closing.locationId === location.id
            );

            const locationProduction = productionEntries.filter(
                (entry) => entry.locationId === location.id
            );

            const locationSales = salesEntries.filter(
                (entry) => entry.locationId === location.id
            );

            const dispatched = transfers.filter(
                (transfer) =>
                    transfer.fromLocationId === location.id &&
                    transfer.dispatchDate >= selectedDate &&
                    transfer.dispatchDate < nextDate
            );

            const received = transfers.filter(
                (transfer) =>
                    transfer.toLocationId === location.id &&
                    transfer.receiptDate !== null &&
                    transfer.receiptDate >= selectedDate &&
                    transfer.receiptDate < nextDate
            );

            return {
                id: location.id,
                code: location.code,
                name: location.name,


                currentStockCartons: locationClosings.reduce(
                    (sum, item) => sum + item.closingCartons,
                    0
                ),

                productionCartons: locationClosings.reduce(
                    (sum, item) => sum + item.productionCartons,
                    0
                ),

                salesCartons: locationClosings.reduce(
                    (sum, item) => sum + item.salesCartons,
                    0
                ),

                transferOutCartons: dispatched.reduce(
                    (sum, item) => sum + item.dispatchedCartons,
                    0
                ),

                transferInCartons: received.reduce(
                    (sum, item) => sum + (item.receivedCartons ?? 0),
                    0
                ),

                finalizedProducts: locationClosings.length,

                finalizedClosingCartons: locationClosings.reduce(
                    (sum, item) => sum + item.closingCartons,
                    0
                ),
            };
        });

        return NextResponse.json({
            success: true,

            debug: {
                totalVariants,
                activeVariants,
                dashboardVariants: variants.length,
            },
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
            },

            selectedDate: selectedDate.toISOString().slice(0, 10),

            summary: {
                // Opening Stock
                totalOpeningStockCartons: closings.reduce(
                    (sum, item) => sum + item.openingCartons,
                    0
                ),

                // Production
                totalProductionCartons: closings.reduce(
                    (sum, item) => sum + item.productionCartons,
                    0
                ),

                // Sales
                totalSalesCartons: closings.reduce(
                    (sum, item) => sum + item.salesCartons,
                    0
                ),

                // Closing Stock
                totalClosingStockCartons: closings.reduce(
                    (sum, item) => sum + item.closingCartons,
                    0
                ),

                // Backward compatibility
                totalCurrentStockCartons: closings.reduce(
                    (sum, item) => sum + item.closingCartons,
                    0
                ),
            },

            locations: locationSummary,

            products: variants.map((variant) => ({
                variantId: variant.id,
                productId: variant.productId,
                productName: variant.product.name,
                brand: variant.product.brand,
                productType: variant.product.productType,
                customerName: variant.product.customer?.companyName ?? null,
                sku: variant.sku,
                bottleSize: variant.bottleSize,
                bottlesPerCarton:
                    variant.packingConfigurations[0]?.bottlesPerCarton ?? null,

                stock: balances
                    .filter((balance) => balance.variantId === variant.id)
                    .map((balance) => ({
                        locationCode: balance.location.code,
                        locationName: balance.location.name,
                        cartons: balance.cartonsOnHand,
                    })),

                dailyClosing: closings
                    .filter((closing) => closing.variantId === variant.id)
                    .map((closing) => ({
                        locationCode: closing.location.code,
                        openingCartons: closing.openingCartons,
                        productionCartons: closing.productionCartons,
                        transferInCartons: closing.transferInCartons,
                        transferOutCartons: closing.transferOutCartons,
                        salesCartons: closing.salesCartons,
                        closingCartons: closing.closingCartons,
                        isFinalized: closing.isFinalized,
                    })),
            })),

            productionEntries,
            salesEntries,

            transfers: transfers.map((transfer) => ({
                id: transfer.id,
                transferNumber: transfer.transferNumber,
                productName: transfer.variant.product.name,
                sku: transfer.variant.sku,
                from: transfer.fromLocation.name,
                to: transfer.toLocation.name,
                dispatchedCartons: transfer.dispatchedCartons,
                receivedCartons: transfer.receivedCartons,
                status: transfer.status,
                dispatchDate: transfer.dispatchDate,
                receiptDate: transfer.receiptDate,
                discrepancyNote: transfer.discrepancyNote,
                approvalNote: transfer.approvalNote,
                dispatchedBy: transfer.dispatchedBy?.name ?? null,
                receivedBy: transfer.receivedBy?.name ?? null,
            })),
        });
    } catch (error) {
        console.error("Production dashboard error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to load production dashboard",
            },
            { status: 500 }
        );
    }
}
