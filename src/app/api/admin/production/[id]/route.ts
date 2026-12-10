import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function PUT(req: Request, context: RouteContext) {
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
                { success: false, message: "You have view-only access." },
                { status: 403 }
            );
        }

        const { id } = await context.params;
        const body = await req.json();

        const quantityCartons = Number(body.quantityCartons);
        const notes = String(body.notes ?? "").trim();

        if (
            !Number.isSafeInteger(quantityCartons) ||
            quantityCartons <= 0 ||
            quantityCartons > 100000
        ) {
            return NextResponse.json(
                { success: false, message: "Enter a valid carton quantity." },
                { status: 400 }
            );
        }

        if (notes.length > 500) {
            return NextResponse.json(
                { success: false, message: "Notes cannot exceed 500 characters." },
                { status: 400 }
            );
        }

        const existing = await prisma.productionEntry.findUnique({
            where: { id },
            include: { location: true },
        });

        if (!existing) {
            return NextResponse.json(
                { success: false, message: "Production entry not found." },
                { status: 404 }
            );
        }

        // Staff can edit only their own entries at their assigned location.
        if (user.role === "CHIBHDA_STAFF") {
            if (
                existing.createdById !== user.id ||
                existing.location.code !== "CHIBHDA"
            ) {
                return NextResponse.json(
                    { success: false, message: "You can edit only your own Chibhda entries." },
                    { status: 403 }
                );
            }
        } else if (user.role === "RAJKOT_STAFF") {
            if (
                existing.createdById !== user.id ||
                existing.location.code !== "RAJKOT"
            ) {
                return NextResponse.json(
                    { success: false, message: "You can edit only your own Rajkot entries." },
                    { status: 403 }
                );
            }
        } else if (user.role !== "ADMIN") {
            return NextResponse.json(
                { success: false, message: "You do not have permission." },
                { status: 403 }
            );
        }

        const difference = quantityCartons - existing.quantityCartons;


        const updatedEntry = await prisma.$transaction(async (tx) => {
            // Re-check the entry inside the transaction.
            const current = await tx.productionEntry.findUnique({
                where: { id },
            });

            if (!current) {
                throw new Error("PRODUCTION_ENTRY_NOT_FOUND");
            }

            if (difference > 0) {
                await tx.inventoryBalance.upsert({
                    where: {
                        locationId_variantId: {
                            locationId: current.locationId,
                            variantId: current.variantId,
                        },
                    },
                    create: {
                        locationId: current.locationId,
                        variantId: current.variantId,
                        cartonsOnHand: difference,
                    },
                    update: {
                        cartonsOnHand: { increment: difference },
                    },
                });
            } else if (difference < 0) {
                const balanceUpdate = await tx.inventoryBalance.updateMany({
                    where: {
                        locationId: current.locationId,
                        variantId: current.variantId,
                        cartonsOnHand: { gte: Math.abs(difference) },
                    },
                    data: {
                        cartonsOnHand: { decrement: Math.abs(difference) },
                    },
                });

                if (balanceUpdate.count !== 1) {
                    throw new Error("INSUFFICIENT_STOCK");
                }
            }

            const entry = await tx.productionEntry.update({
                where: { id },
                data: {
                    quantityCartons,
                    notes: notes || null,
                },
            });

            if (difference !== 0) {
                await tx.stockMovement.create({
                    data: {
                        locationId: current.locationId,
                        variantId: current.variantId,
                        movementType: "ADJUSTMENT",
                        quantityChange: difference,
                        bottlesPerCartonSnapshot:
                            current.bottlesPerCartonSnapshot,
                        referenceType: "PRODUCTION_EDIT",
                        referenceId: current.id,
                        notes: `Production entry edited. Previous: ${current.quantityCartons}, Updated: ${quantityCartons}`,
                        createdById: user.id,
                    },
                });
            }



            return entry;
        });

        return NextResponse.json({
            success: true,
            message: "Production entry updated and stock adjusted successfully.",
            entry: updatedEntry,
        });
    } catch (error) {
        console.error("Production PUT error:", error);

        if (error instanceof Error) {
            if (error.message === "INSUFFICIENT_STOCK") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Stock is insufficient to reduce this production quantity.",
                    },
                    { status: 400 }
                );
            }

            if (error.message === "PRODUCTION_ENTRY_NOT_FOUND") {
                return NextResponse.json(
                    { success: false, message: "Production entry not found." },
                    { status: 404 }
                );
            }
        }

        return NextResponse.json(
            { success: false, message: "Unable to update production entry." },
            { status: 500 }
        );
    }
}