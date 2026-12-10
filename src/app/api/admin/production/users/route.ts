
import { NextResponse } from "next/server";
import { isAdminAuthenticated, hashPassword } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_ROLES = [
    "CHIBHDA_STAFF",
    "RAJKOT_STAFF",
    "PRODUCTION_VIEWER",
] as const;

export async function GET() {
    try {
        const authenticated = await isAdminAuthenticated();

        if (!authenticated) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const users = await prisma.user.findMany({
            orderBy: { createdAt: "desc" },
            select: {
                id: true,
                name: true,
                username: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
        });

        return NextResponse.json({ success: true, users });
    } catch (error) {
        console.error("Fetch users error:", error);

        return NextResponse.json(
            { error: "Unable to fetch users." },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const authenticated = await isAdminAuthenticated();

        if (!authenticated) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await req.json();

        const name = String(body.name || "").trim();
        const username = String(body.username || "")
            .trim()
            .toLowerCase();
        const password = String(body.password || "");
        const role = String(body.role || "");

        if (!name || !username || !password || !role) {
            return NextResponse.json(
                { error: "All fields are required." },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { error: "Password must contain at least 8 characters." },
                { status: 400 }
            );
        }

        if (!ALLOWED_ROLES.includes(role as typeof ALLOWED_ROLES[number])) {
            return NextResponse.json(
                { error: "Invalid user role." },
                { status: 400 }
            );
        }

        const existingUser = await prisma.user.findUnique({
            where: { username },
        });

        if (existingUser) {
            return NextResponse.json(
                { error: "Username already exists." },
                { status: 409 }
            );
        }

        const user = await prisma.user.create({
            data: {
                name,
                username,
                passwordHash: hashPassword(password),
                role: role as typeof ALLOWED_ROLES[number],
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

        return NextResponse.json(
            {
                success: true,
                message: "User created successfully.",
                user,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create user error:", error);

        return NextResponse.json(
            { error: "Unable to create user." },
            { status: 500 }
        );
    }
}
