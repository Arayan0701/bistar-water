
import { NextResponse } from "next/server";

import {
  ADMIN_COOKIE,
  createSessionToken,
  hashPassword,
  verifyPassword,
} from "@/lib/cms";

import { prisma } from "@/lib/prisma";

import {
  clearUserSession,
  getPublicCurrentUser,
  setUserSession,
  verifyHashedPassword,
} from "@/lib/auth";
import {
  checkLoginRateLimit,
  getClientIp,
  logSecurityEvent,
  verifySameOrigin,
} from "@/lib/security";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    logSecurityEvent("admin_login_csrf_blocked", { ip: getClientIp(req) });
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const ip = getClientIp(req);
  const limit = await checkLoginRateLimit(`admin-login:${ip}`);
  if (!limit.allowed) {
    logSecurityEvent("admin_login_locked", { ip, retryAfterSeconds: limit.retryAfterSeconds });
    return NextResponse.json(
      { error: "Too many failed attempts. Please try again later." },
      {
        status: 429,
        headers: limit.retryAfterSeconds
          ? { "Retry-After": String(limit.retryAfterSeconds) }
          : undefined,
      }
    );
  }

  try {
    const body = await req.json();

    const username = String(body.username || "")
      .trim()
      .toLowerCase();

    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    let passwordValid = verifyHashedPassword(
      password,
      user.passwordHash
    );

    // Keep the existing ADMIN_PASSWORD login working during migration.
    if (
      !passwordValid &&
      user.role === "ADMIN" &&
      username === "admin" &&
      verifyPassword(password)
    ) {
      passwordValid = true;

      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: hashPassword(password) },
      });
    }

    if (!passwordValid) {
      return NextResponse.json(
        { error: "Invalid username or password." },
        { status: 401 }
      );
    }

    await setUserSession(user.id);

    const response = NextResponse.json({
      ok: true,
      user: {
        id: user.id,
        name: user.name,
        username: user.username,
        role: user.role,
      },
    });

    // Preserve compatibility with existing CMS APIs for Main Admin.
    if (user.role === "ADMIN") {
      response.cookies.set(ADMIN_COOKIE, createSessionToken(user.id), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 12,
      });
    }

    return response;
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { error: "Unable to sign in. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const user = await getPublicCurrentUser();

    return NextResponse.json({
      authenticated: Boolean(user),
      user,
    });
  } catch (error) {
    console.error("Admin auth check error:", error);

    return NextResponse.json(
      { authenticated: false, user: null },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  await clearUserSession();

  const response = NextResponse.json({ ok: true });

  response.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
