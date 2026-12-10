
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function parseDate(value: unknown): Date | null {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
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

function parseCartons(value: unknown, field: string): number {
    const number = typeof value === "number" ? value : Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < 0 ||
        number > 1000000
    ) {
        throw new Error(`${field}_INVALID`);
    }

    return number;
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

        const { searchParams } = new URL(request.url);
        const isHistory = searchParams.get("history") === "1";
        const requestedLocation = searchParams.get("locationCode");

        let locationCodes: ("CHIBHDA" | "RAJKOT")[];

        if (user.role === "CHIBHDA_STAFF") {
            locationCodes = ["CHIBHDA"];
        } else if (user.role === "RAJKOT_STAFF") {
            locationCodes = ["RAJKOT"];
        } else if (
            user.role === "ADMIN" ||
            user.role === "PRODUCTION_VIEWER"
        ) {
            if (isHistory && requestedLocation === "ALL") {
                locationCodes = ["CHIBHDA", "RAJKOT"];
            } else if (
                requestedLocation === "CHIBHDA" ||
                requestedLocation === "RAJKOT"
            ) {
                locationCodes = [requestedLocation];
            } else {
                return NextResponse.json(
                    { success: false, message: "Select a valid location." },
                    { status: 400 }
                );
            }
        } else {
            return NextResponse.json(
                { success: false, message: "You do not have permission." },
                { status: 403 }
            );
        }

        const locations = await prisma.location.findMany({
            where: {
                code: { in: locationCodes },
                isActive: true,
            },
        });

        if (locations.length !== locationCodes.length) {
            return NextResponse.json(
                { success: false, message: "Location not found." },
                { status: 404 }
            );
        }

        const location = locations[0];

        // HISTORY API
        if (isHistory) {
            const month = searchParams.get("month") || "";

            if (!/^\d{4}-\d{2}$/.test(month)) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Valid month is required (YYYY-MM).",
                    },
                    { status: 400 }
                );
            }

            const [year, monthNumber] = month.split("-").map(Number);

            if (monthNumber < 1 || monthNumber > 12) {
                return NextResponse.json(
                    { success: false, message: "Invalid month." },
                    { status: 400 }
                );
            }

            const startDate = new Date(
                Date.UTC(year, monthNumber - 1, 1)
            );
            const endDate = new Date(
                Date.UTC(year, monthNumber, 1)
            );

            const variantId =
                searchParams.get("variantId")?.trim() || "";

            const history = await prisma.dailyClosing.findMany({
                where: {
                    locationId: {
                        in: locations.map((item) => item.id),
                    },
                    closingDate: {
                        gte: startDate,
                        lt: endDate,
                    },
                    ...(variantId ? { variantId } : {}),
                },
                include: {
                    location: true,
                    variant: {
                        include: {
                            product: true,
                        },
                    },
                },
                orderBy: [
                    { closingDate: "desc" },
                    { createdAt: "desc" },
                ],
            });

            return NextResponse.json({
                success: true,
                history,
                count: history.length,
            });
        }

        // PREVIOUS CLOSING API
        const variantId =
            searchParams.get("variantId")?.trim() || "";
        const closingDateValue =
            searchParams.get("closingDate") || "";

        const selectedDate = parseDate(closingDateValue);

        if (!variantId || !selectedDate) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Product and valid closing date are required.",
                },
                { status: 400 }
            );
        }

        const variant = await prisma.productVariant.findFirst({
            where: {
                id: variantId,
                isActive: true,
                product: { isActive: true },
            },
        });

        if (!variant) {
            return NextResponse.json(
                { success: false, message: "Product variant not found." },
                { status: 404 }
            );
        }

        const previousClosing = await prisma.dailyClosing.findFirst({
            where: {
                locationId: location.id,
                variantId,
                closingDate: {
                    lt: selectedDate,
                },
                isFinalized: true,
            },
            orderBy: {
                closingDate: "desc",
            },
            select: {
                closingDate: true,
                closingCartons: true,
            },
        });

        return NextResponse.json({
            success: true,
            openingCartons: previousClosing?.closingCartons ?? 0,
            previousClosingDate: previousClosing?.closingDate ?? null,
            source: previousClosing
                ? "PREVIOUS_CLOSING"
                : "NO_PREVIOUS_CLOSING",
        });
    } catch (error) {
        console.error("Daily closing GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to load daily closing data.",
            },
            { status: 500 }
        );
    }
}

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
                {
                    success: false,
                    message:
                        "View-only users cannot save daily closing.",
                },
                { status: 403 }
            );
        }

        const body = await request.json();

        const variantId =
            typeof body.variantId === "string"
                ? body.variantId.trim()
                : "";

        const closingDate = parseDate(body.closingDate);

        const notes =
            typeof body.notes === "string"
                ? body.notes.trim()
                : "";

        if (!variantId || !closingDate) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Product and valid closing date are required.",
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

        // India Standard Time date check
        const todayInIndia = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).format(new Date());

        const closingDateKey = closingDate.toISOString().slice(0, 10);

        if (closingDateKey > todayInIndia) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Future closing dates are not allowed.",
                },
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
                    {
                        success: false,
                        message: "Select a valid location.",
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

        const openingCartons = parseCartons(
            body.openingCartons,
            "OPENING"
        );
        const productionCartons = parseCartons(
            body.productionCartons,
            "PRODUCTION"
        );
        const transferInCartons = parseCartons(
            body.transferInCartons,
            "TRANSFER_IN"
        );
        const transferOutCartons = parseCartons(
            body.transferOutCartons,
            "TRANSFER_OUT"
        );
        const salesCartons = parseCartons(
            body.salesCartons,
            "SALES"
        );

        const closingCartons =
            openingCartons +
            productionCartons +
            transferInCartons -
            transferOutCartons -
            salesCartons;

        if (
            !Number.isSafeInteger(closingCartons) ||
            closingCartons < 0
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Calculated closing stock cannot be negative.",
                },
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
            });

            if (!variant) {
                throw new Error("VARIANT_NOT_FOUND");
            }

            const existing = await tx.dailyClosing.findUnique({
                where: {
                    locationId_variantId_closingDate: {
                        locationId: location.id,
                        variantId,
                        closingDate,
                    },
                },
            });

            if (existing) {
                throw new Error("CLOSING_ALREADY_EXISTS");
            }

            const closing = await tx.dailyClosing.create({
                data: {
                    locationId: location.id,
                    variantId,
                    closingDate,
                    openingCartons,
                    productionCartons,
                    transferInCartons,
                    transferOutCartons,
                    salesCartons,
                    closingCartons,
                    isFinalized: true,
                    finalizedAt: new Date(),
                    notes: notes || null,
                },
            });

            // Historical closing must not overwrite current inventory.
            let inventory = null;

            if (closingDateKey === todayInIndia) {
                inventory = await tx.inventoryBalance.upsert({
                    where: {
                        locationId_variantId: {
                            locationId: location.id,
                            variantId,
                        },
                    },
                    create: {
                        locationId: location.id,
                        variantId,
                        cartonsOnHand: closingCartons,
                    },
                    update: {
                        cartonsOnHand: closingCartons,
                    },
                });
            }

            return {
                closing,
                inventory,
                inventoryUpdated: closingDateKey === todayInIndia,
            };
        });

        return NextResponse.json({
            success: true,
            message: result.inventoryUpdated
                ? "Daily closing saved and current inventory stock updated successfully."
                : "Historical daily closing saved. Current inventory stock was not changed.",
            closing: result.closing,
            inventory: result.inventory,
            inventoryUpdated: result.inventoryUpdated,
        });
    } catch (error) {
        if (error instanceof Error) {
            const knownErrors: Record<
                string,
                { message: string; status: number }
            > = {
                LOCATION_NOT_FOUND: {
                    message: "Location not found.",
                    status: 404,
                },
                VARIANT_NOT_FOUND: {
                    message: "Product variant not found.",
                    status: 404,
                },
                CLOSING_ALREADY_EXISTS: {
                    message:
                        "Daily closing already exists for this product and date.",
                    status: 409,
                },
                OPENING_INVALID: {
                    message:
                        "Opening Stock must be a whole number from 0 to 1,000,000.",
                    status: 400,
                },
                PRODUCTION_INVALID: {
                    message:
                        "Production must be a whole number from 0 to 1,000,000.",
                    status: 400,
                },
                TRANSFER_IN_INVALID: {
                    message:
                        "Transfer In must be a whole number from 0 to 1,000,000.",
                    status: 400,
                },
                TRANSFER_OUT_INVALID: {
                    message:
                        "Transfer Out must be a whole number from 0 to 1,000,000.",
                    status: 400,
                },
                SALES_INVALID: {
                    message:
                        "Sales must be a whole number from 0 to 1,000,000.",
                    status: 400,
                },
            };

            const known = knownErrors[error.message];

            if (known) {
                return NextResponse.json(
                    { success: false, message: known.message },
                    { status: known.status }
                );
            }
        }

        console.error("Daily closing error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to save daily closing.",
            },
            { status: 500 }
        );
    }
}
