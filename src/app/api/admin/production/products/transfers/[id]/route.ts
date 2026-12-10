
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function PATCH(
    request: NextRequest,
    { params }: RouteContext
) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (
            user.role !== "ADMIN" &&
            user.role !== "RAJKOT_STAFF"
        ) {
            return NextResponse.json(
                { success: false, message: "Only Rajkot staff or Admin can confirm receipt" },
                { status: 403 }
            );
        }

        const { id } = await params;
        const body = await request.json();
        const receivedCartons = Number(body.receivedCartons);
        const discrepancyNote =
            typeof body.discrepancyNote === "string"
                ? body.discrepancyNote.trim()
                : "";

        if (
            !Number.isSafeInteger(receivedCartons) ||
            receivedCartons <= 0 ||
            receivedCartons > 100000
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid received quantity" },
                { status: 400 }
            );
        }

        if (discrepancyNote.length > 500) {
            return NextResponse.json(
                { success: false, message: "Discrepancy note is too long" },
                { status: 400 }
            );
        }

        const result = await prisma.$transaction(async (tx) => {
            const transfer = await tx.stockTransfer.findUnique({
                where: { id },
                include: {
                    toLocation: true,
                    fromLocation: true,
                },
            });

            if (!transfer) {
                throw new Error("TRANSFER_NOT_FOUND");
            }

            if (transfer.toLocation.code !== "RAJKOT") {
                throw new Error("INVALID_DESTINATION");
            }

            if (transfer.status !== "DISPATCHED") {
                throw new Error("TRANSFER_ALREADY_PROCESSED");
            }

            const isMismatch =
                receivedCartons !== transfer.dispatchedCartons;

            if (isMismatch && !discrepancyNote) {
                throw new Error("DISCREPANCY_NOTE_REQUIRED");
            }

            const nextStatus = isMismatch
                ? "MISMATCH_PENDING"
                : "RECEIVED";

            // Prevent duplicate receipt confirmation.
            const claimed = await tx.stockTransfer.updateMany({
                where: {
                    id,
                    status: "DISPATCHED",
                },
                data: {
                    receivedCartons,
                    receiptDate: new Date(),
                    discrepancyNote: isMismatch ? discrepancyNote : null,
                    status: nextStatus,
                    receivedById: user.id,
                },
            });

            if (claimed.count !== 1) {
                throw new Error("TRANSFER_ALREADY_PROCESSED");
            }

            // Add stock only when dispatched and received quantities match.
            // Mismatched stock waits for Admin approval.
            if (!isMismatch) {
                await tx.inventoryBalance.upsert({
                    where: {
                        locationId_variantId: {
                            locationId: transfer.toLocationId,
                            variantId: transfer.variantId,
                        },
                    },
                    create: {
                        locationId: transfer.toLocationId,
                        variantId: transfer.variantId,
                        cartonsOnHand: receivedCartons,
                    },
                    update: {
                        cartonsOnHand: {
                            increment: receivedCartons,
                        },
                    },
                });

                await tx.stockMovement.create({
                    data: {
                        locationId: transfer.toLocationId,
                        variantId: transfer.variantId,
                        movementType: "TRANSFER_IN",
                        quantityChange: receivedCartons,
                        bottlesPerCartonSnapshot:
                            transfer.bottlesPerCartonSnapshot,
                        referenceType: "STOCK_TRANSFER",
                        referenceId: transfer.id,
                        notes: `Received from Chibhda. Transfer: ${transfer.transferNumber}`,
                        createdById: user.id,
                    },
                });
            }

            await tx.auditLog.create({
                data: {
                    userId: user.id,
                    action: "RECEIVE",
                    entityType: "StockTransfer",
                    entityId: transfer.id,
                    afterData: {
                        transferNumber: transfer.transferNumber,
                        dispatchedCartons: transfer.dispatchedCartons,
                        receivedCartons,
                        status: nextStatus,
                        discrepancyNote: isMismatch ? discrepancyNote : null,
                    },
                },
            });

            return {
                transferId: transfer.id,
                transferNumber: transfer.transferNumber,
                dispatchedCartons: transfer.dispatchedCartons,
                receivedCartons,
                status: nextStatus,
                stockUpdated: !isMismatch,
            };
        });

        return NextResponse.json({
            success: true,
            message:
                result.status === "RECEIVED"
                    ? "Stock received successfully"
                    : "Quantity mismatch recorded. Waiting for Admin approval.",
            transfer: result,
        });
    } catch (error) {
        if (error instanceof Error) {
            const errors: Record<string, { message: string; status: number }> = {
                TRANSFER_NOT_FOUND: {
                    message: "Transfer not found",
                    status: 404,
                },
                INVALID_DESTINATION: {
                    message: "This transfer is not addressed to Rajkot",
                    status: 403,
                },
                TRANSFER_ALREADY_PROCESSED: {
                    message: "This transfer has already been processed",
                    status: 409,
                },
                DISCREPANCY_NOTE_REQUIRED: {
                    message: "Please provide a reason for the quantity mismatch",
                    status: 400,
                },
            };

            const knownError = errors[error.message];

            if (knownError) {
                return NextResponse.json(
                    { success: false, message: knownError.message },
                    { status: knownError.status }
                );
            }
        }

        console.error("Transfer receipt error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to confirm stock receipt" },
            { status: 500 }
        );
    }
}
