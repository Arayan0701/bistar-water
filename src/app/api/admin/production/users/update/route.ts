import { NextRequest, NextResponse } from "next/server";
import { randomBytes, scryptSync } from "crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function makePasswordHash(password: string) {
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}

export async function PATCH(req: NextRequest) {
    try {
        const currentUser = await getCurrentUser();
        if (!currentUser || currentUser.role !== "ADMIN" || !currentUser.isActive) {
            return NextResponse.json({ error: "Main Admin access required." }, { status: 403 });
        }

        const body = await req.json();
        const userId = String(body.userId ?? "").trim();
        const username = String(body.username ?? "").trim().toLowerCase();
        const password = String(body.password ?? "");

        if (!userId) {
            return NextResponse.json({ error: "Staff account ID is required." }, { status: 400 });
        }
        if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
            return NextResponse.json(
                { error: "Username must be 3–32 characters and use only letters, numbers, dot, underscore or hyphen." },
                { status: 400 }
            );
        }
        if (password && password.length < 8) {
            return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
        }

        const target = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, role: true },
        });
        if (!target || target.role === "ADMIN") {
            return NextResponse.json({ error: "Staff account not found or cannot be edited here." }, { status: 404 });
        }

        const duplicate = await prisma.user.findUnique({ where: { username } });
        if (duplicate && duplicate.id !== userId) {
            return NextResponse.json({ error: "This username is already in use." }, { status: 409 });
        }

        const updated = await prisma.user.update({
            where: { id: userId },
            data: {
                username,
                ...(password ? { passwordHash: makePasswordHash(password) } : {}),
            },
            select: { id: true, name: true, username: true, role: true, isActive: true },
        });

        return NextResponse.json({ ok: true, user: updated, message: "Staff login updated successfully." });
    } catch (error) {
        console.error("Staff login update error:", error);
        return NextResponse.json({ error: "Unable to update staff login." }, { status: 500 });
    }
}
