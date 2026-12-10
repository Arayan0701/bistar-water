
import {
    createHmac,
    randomBytes,
    scryptSync,
    timingSafeEqual,
} from "crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
    ADMIN_COOKIE,
    isAdminAuthenticated,
    verifyPassword,
} from "@/lib/cms";

export const USER_COOKIE = "bistar_user_session";

const SESSION_DURATION = 12 * 60 * 60 * 1000;

function sessionSecret() {
    const secret = process.env.ADMIN_SESSION_SECRET;

    if (!secret) {
        throw new Error("ADMIN_SESSION_SECRET is not configured.");
    }

    return secret;
}

export function verifyHashedPassword(
    password: string,
    storedHash: string
) {
    try {
        const [salt, hash] = storedHash.split(":");

        if (!salt || !hash) return false;

        const actual = scryptSync(password, salt, 64);
        const expected = Buffer.from(hash, "hex");

        if (actual.length !== expected.length) return false;

        return timingSafeEqual(actual, expected);
    } catch {
        return false;
    }
}

function createUserSession(userId: string) {
    const timestamp = Date.now().toString();
    const nonce = randomBytes(16).toString("hex");
    const payload = `${userId}.${timestamp}.${nonce}`;

    const signature = createHmac("sha256", sessionSecret())
        .update(payload)
        .digest("hex");

    return `${payload}.${signature}`;
}

function verifyUserSession(token?: string) {
    if (!token) return null;

    const parts = token.split(".");

    if (parts.length !== 4) return null;

    const [userId, timestamp, nonce, signature] = parts;

    if (!userId || !timestamp || !nonce || !signature) {
        return null;
    }

    const createdAt = Number(timestamp);

    if (
        !Number.isFinite(createdAt) ||
        Date.now() - createdAt > SESSION_DURATION ||
        createdAt > Date.now() + 60_000
    ) {
        return null;
    }

    const payload = `${userId}.${timestamp}.${nonce}`;

    const expected = createHmac("sha256", sessionSecret())
        .update(payload)
        .digest("hex");

    const actualBuffer = Buffer.from(signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");

    if (actualBuffer.length !== expectedBuffer.length) {
        return null;
    }

    try {
        if (!timingSafeEqual(actualBuffer, expectedBuffer)) {
            return null;
        }
    } catch {
        return null;
    }

    return userId;
}

export async function setUserSession(userId: string) {
    const token = createUserSession(userId);
    const jar = await cookies();

    jar.set(USER_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12,
    });
}

export async function clearUserSession() {
    const jar = await cookies();

    jar.set(USER_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
    });

    jar.set(ADMIN_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
    });
}

export async function getCurrentUser() {
    const jar = await cookies();
    const token = jar.get(USER_COOKIE)?.value;
    const userId = verifyUserSession(token);

    if (userId) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (user?.isActive) return user;
    }

    // Backward compatibility for an existing legacy Main Admin session.
    if (await isAdminAuthenticated()) {
        const admin = await prisma.user.findUnique({
            where: { username: "admin" },
        });

        if (admin?.isActive && admin.role === "ADMIN") {
            return admin;
        }
    }

    return null;
}

export async function getPublicCurrentUser() {
    const user = await getCurrentUser();

    if (!user) return null;

    return {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
    };
}

export async function isMainAdmin() {
    const user = await getCurrentUser();
    return user?.role === "ADMIN";
}
