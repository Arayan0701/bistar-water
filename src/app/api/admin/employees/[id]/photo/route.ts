
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isMainAdmin } from "@/lib/auth";
import { decryptFile } from "@/lib/employee-security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        if (!(await isMainAdmin())) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 403 }
            );
        }

        const { id } = await params;

        const employee = await prisma.employee.findUnique({
            where: { id },
            select: {
                photoData: true,
                photoMime: true,
            },
        });

        if (!employee?.photoData || !employee.photoMime) {
            return NextResponse.json(
                { error: "Photo not found." },
                { status: 404 }
            );
        }

        if (!["image/jpeg", "image/png"].includes(employee.photoMime)) {
            return NextResponse.json(
                { error: "Invalid photo type." },
                { status: 415 }
            );
        }

        const decrypted = decryptFile(
            Buffer.from(employee.photoData)
        );

        return new Response(new Uint8Array(decrypted), {
            headers: {
                "Content-Type": employee.photoMime,
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
            },
        });
    } catch (error) {
        console.error("Employee photo error:", error);

        return NextResponse.json(
            { error: "Unable to load photo." },
            { status: 500 }
        );
    }
}
