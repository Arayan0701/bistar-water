import { NextResponse } from "next/server";
import { getCurrentUser, hashPassword } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedRoles = [
    "CHIBHDA_STAFF",
    "RAJKOT_STAFF",
    "PRODUCTION_VIEWER",
] as const;

export async function GET() {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const users = await prisma.user.findMany({
        orderBy: { createdAt: "asc" },
        select: {
            id: true,
            name: true,
            username: true,
            role: true,
            isActive: true,
            createdAt: true,
        },
    });

    return NextResponse.json({ users });
}

export async function POST(req: Request) {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "ADMIN") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));

    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "");

    if (!name || !username || !password || !role) {
        return NextResponse.json(
            { error: "All fields are required." },
            { status: 400 }
        );
    }

    if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
        return NextResponse.json(
            { error: "Username must be 3–30 characters (letters, numbers, ., _ or -)." },
            { status: 400 }
        );
    }

    if (password.length < 8) {
        return NextResponse.json(
            { error: "Password must be at least 8 characters." },
            { status: 400 }
        );
    }

    if (!allowedRoles.includes(role as (typeof allowedRoles)[number])) {
        return NextResponse.json(
            { error: "Invalid account role." },
            { status: 400 }
        );
    }

    try {
        const user = await prisma.user.create({
            data: {
                name,
                username,
                passwordHash: hashPassword(password),
                role: role as (typeof allowedRoles)[number],
                isActive: true,
            },
            select: {
                id: true,
                name: true,
                username: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });

        return NextResponse.json({ ok: true, user }, { status: 201 });
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2002"
        ) {
            return NextResponse.json(
                { error: "This username is already in use." },
                { status: 409 }
            );
        }

        console.error("User creation failed:", error);

        return NextResponse.json(
            { error: "Unable to create user." },
            { status: 500 }
        );
    }
}