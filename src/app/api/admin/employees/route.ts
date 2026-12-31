
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isMainAdmin } from "@/lib/auth";
import {
    encryptData,
    decryptData,
    encryptFile,
} from "@/lib/employee-security";
import { logSecurityEvent, validateUploadedFile } from "@/lib/security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function GET() {
    try {
        if (!(await isMainAdmin())) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
            );
        }

        const employees = await prisma.employee.findMany({
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({
            success: true,
            employees: employees.map((employee) => ({
                id: employee.id,
                ...JSON.parse(decryptData(employee.encryptedData)),
                hasPhoto: !!employee.photoData,
                hasIdProof: !!employee.idProofData,
                createdAt: employee.createdAt,
                updatedAt: employee.updatedAt,
            })),
        });
    } catch (error) {
        console.error("Employee fetch error:", error);
        return NextResponse.json(
            { error: "Unable to fetch employee records." },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        if (!(await isMainAdmin())) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
            );
        }

        const form = await req.formData();
        const rawData = form.get("employeeData");

        if (typeof rawData !== "string") {
            return NextResponse.json(
                { error: "Employee details are required." },
                { status: 400 }
            );
        }

        const data = JSON.parse(rawData);

        if (
            !data.fullName ||
            typeof data.fullName !== "string" ||
            !data.mobile
        ) {
            return NextResponse.json(
                { error: "Name and mobile number are required." },
                { status: 400 }
            );
        }

        const photo = form.get("photo");
        const idProof = form.get("idProof");

        if (photo instanceof File && photo.size > 0) {
            const check = await validateUploadedFile(photo, ["image/jpeg", "image/png", "image/webp"], MAX_FILE_SIZE);
            if (!check.ok) {
                logSecurityEvent("employee_upload_rejected", { field: "photo", reason: check.error });
                return NextResponse.json({ error: check.error }, { status: 400 });
            }
        }

        if (idProof instanceof File && idProof.size > 0) {
            const check = await validateUploadedFile(idProof, ["image/jpeg", "image/png", "image/webp", "application/pdf"], MAX_FILE_SIZE);
            if (!check.ok) {
                logSecurityEvent("employee_upload_rejected", { field: "idProof", reason: check.error });
                return NextResponse.json({ error: check.error }, { status: 400 });
            }
        }

        const employee = await prisma.employee.create({
            data: {
                encryptedData: encryptData(JSON.stringify(data)),
                photoData:
                    photo instanceof File && photo.size > 0
                        ? new Uint8Array(
                            encryptFile(
                                Buffer.from(await photo.arrayBuffer())
                            )
                        )
                        : undefined,
                photoMime:
                    photo instanceof File && photo.size > 0
                        ? photo.type
                        : undefined,
                idProofData:
                    idProof instanceof File && idProof.size > 0
                        ? new Uint8Array(
                            encryptFile(
                                Buffer.from(await idProof.arrayBuffer())
                            )
                        )
                        : undefined,
                idProofMime:
                    idProof instanceof File && idProof.size > 0
                        ? idProof.type
                        : undefined,
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Employee registered successfully.",
                id: employee.id,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Employee registration error:", error);
        return NextResponse.json(
            { error: "Employee registration failed." },
            { status: 500 }
        );
    }
}

// DELETE EMPLOYEE
export async function DELETE(req: Request) {
    try {
        if (!(await isMainAdmin())) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
            );
        }

        const id = new URL(req.url).searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { error: "Employee ID is required." },
                { status: 400 }
            );
        }

        const employee = await prisma.employee.findUnique({
            where: { id },
            select: { id: true },
        });

        if (!employee) {
            return NextResponse.json(
                { error: "Employee not found." },
                { status: 404 }
            );
        }

        await prisma.employee.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: "Employee deleted successfully.",
        });
    } catch (error) {
        console.error("Employee deletion error:", error);

        return NextResponse.json(
            { error: "Unable to delete employee." },
            { status: 500 }
        );
    }
}
