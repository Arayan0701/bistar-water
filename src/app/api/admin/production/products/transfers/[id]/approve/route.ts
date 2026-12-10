
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function POST(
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

        if (user.role !== "ADMIN") {
            return NextResponse.json(
                { success: false, message: "Only Main Admin can approve mismatches" },
                { status: 403 }
            );
        }

        const { id } = await params;
        const body = await request.json();

        const approvalNote =
            typeof body.approvalNote === "string"
                ? body.approvalNote.trim()
                : "";

        if (!approvalNote || approvalNote.length > 500) {
            return NextResponse.json(
                {
                    success: false,
                    message: "A valid approval note is required",
                },
                { status: 400 }
            );
        }

        const result = await prisma.$transaction(async (tx) => {
            const transfer = await tx.stockTransfer.findUnique({
                where: { id },
            });

            if (!transfer) {
                throw new Error("TRANSFER_NOT_FOUND");
            }

            if (transfer.status !== "MISMATCH_PENDING") {
                throw new Error("NOT_PENDING");
            }

            if (
                transfer.receivedCartons === null ||
                transfer.receivedCartons <= 0
            ) {
                throw new Error("INVALID_RECEIVED_QUANTITY");
            }

            // Claim this pending transfer to prevent duplicate approvals.
            const claimed = await tx.stockTransfer.updateMany({
                where: {
                    id,
                    status: "MISMATCH_PENDING",
                },
                data: {
                    status: "APPROVED_WITH_DIFFERENCE",
                    approvalNote,
                    approvedById: user.id,
                },
            });

            if (claimed.count !== 1) {
                throw new Error("NOT_PENDING");
            }

            const actualReceived = transfer.receivedCartons;

            // Add only the quantity actually received at Rajkot.
            const balance = await tx.inventoryBalance.upsert({
                where: {
                    locationId_variantId: {
                        locationId: transfer.toLocationId,
                        variantId: transfer.variantId,
                    },
                },
                create: {
                    locationId: transfer.toLocationId,
                    variantId: transfer.variantId,
                    cartonsOnHand: actualReceived,
                },
                update: {
                    cartonsOnHand: {
                        increment: actualReceived,
                    },
                },
            });

            await tx.stockMovement.create({
                data: {
                    locationId: transfer.toLocationId,
                    variantId: transfer.variantId,
                    movementType: "TRANSFER_IN",
                    quantityChange: actualReceived,
                    bottlesPerCartonSnapshot:
                        transfer.bottlesPerCartonSnapshot,
                    referenceType: "STOCK_TRANSFER",
                    referenceId: transfer.id,
                    notes: `Mismatch approved by Admin. Transfer: ${transfer.transferNumber}. ${approvalNote}`,
                    createdById: user.id,
                },
            });

            await tx.auditLog.create({
                data: {
                    userId: user.id,
                    action: "APPROVE_MISMATCH",
                    entityType: "StockTransfer",
                    entityId: transfer.id,
                    beforeData: {
                        status: "MISMATCH_PENDING",
                    },
                    afterData: {
                        status: "APPROVED_WITH_DIFFERENCE",
                        dispatchedCartons: transfer.dispatchedCartons,
                        receivedCartons: actualReceived,
                        approvalNote,
                    },
                },
            });

            return {
                transferNumber: transfer.transferNumber,
                dispatchedCartons: transfer.dispatchedCartons,
                receivedCartons: actualReceived,
                approvedDifference:
                    transfer.dispatchedCartons - actualReceived,
                status: "APPROVED_WITH_DIFFERENCE",
                balance,
            };
        });

        return NextResponse.json({
            success: true,
            message: "Transfer mismatch approved. Rajkot stock updated.",
            transfer: result,
        });
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === "TRANSFER_NOT_FOUND") {
                return NextResponse.json(
                    { success: false, message: "Transfer not found" },
                    { status: 404 }
                );
            }

            if (error.message === "NOT_PENDING") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "This transfer is not pending approval or was already processed",
                    },
                    { status: 409 }
                );
            }

            if (error.message === "INVALID_RECEIVED_QUANTITY") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "Received quantity is invalid",
                    },
                    { status: 400 }
                );
            }
        }

        console.error("Transfer approval error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to approve transfer" },
            { status: 500 }
        );
    }
}
