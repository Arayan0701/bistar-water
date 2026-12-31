import { prisma } from "@/lib/prisma";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

export function getClientIp(req: Request): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded && process.env.TRUST_PROXY === "true") {
    return forwarded.split(",")[0].trim();
  }
  return "unknown";
}

export async function checkLoginRateLimit(key: string): Promise<{
  allowed: boolean;
  retryAfterSeconds?: number;
}> {
  try {
    const now = new Date();
    const record = await prisma.loginAttempt.findUnique({ where: { key } });
    if (!record) return { allowed: true };

    if (record.lockedUntil && now < record.lockedUntil) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((record.lockedUntil.getTime() - now.getTime()) / 1000),
      };
    }

    if (now.getTime() - record.firstAttemptAt.getTime() > WINDOW_MS) {
      return { allowed: true };
    }

    if (record.count >= MAX_ATTEMPTS) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil(
          (record.firstAttemptAt.getTime() + WINDOW_MS - now.getTime()) / 1000
        ),
      };
    }

    return { allowed: true };
  } catch {
    logSecurityEvent("rate_limit_db_error", { key });
    if (process.env.NODE_ENV === "production") {
      return { allowed: false, retryAfterSeconds: 60 };
    }
    return { allowed: true };
  }
}

export async function recordFailedLogin(key: string): Promise<void> {
  try {
    const now = new Date();
    await prisma.$transaction(async (tx) => {
      const existing = await tx.loginAttempt.findUnique({ where: { key } });
      if (!existing || now.getTime() - existing.firstAttemptAt.getTime() > WINDOW_MS) {
        await tx.loginAttempt.upsert({
          where: { key },
          create: { key, count: 1, firstAttemptAt: now, lockedUntil: null },
          update: { count: 1, firstAttemptAt: now, lockedUntil: null },
        });
      } else {
        const nextCount = existing.count + 1;
        await tx.loginAttempt.update({
          where: { key },
          data: {
            count: nextCount,
            lockedUntil:
              nextCount >= MAX_ATTEMPTS ? new Date(now.getTime() + WINDOW_MS) : existing.lockedUntil,
          },
        });
      }

      // Clean up expired records
      const cutoff = new Date(now.getTime() - WINDOW_MS);
      await tx.loginAttempt.deleteMany({
        where: {
          firstAttemptAt: { lt: cutoff },
          OR: [{ lockedUntil: null }, { lockedUntil: { lt: now } }],
        },
      });
    });
  } catch {
    // Non-fatal if table not yet migrated
  }
}

export async function clearLoginAttempts(key: string): Promise<void> {
  try {
    await prisma.loginAttempt.deleteMany({ where: { key } });
  } catch {
    // Non-fatal
  }
}

export function verifySameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return true;

  try {
    const originHost = new URL(origin).host;
    if (originHost === host) return true;
    const allowed = (process.env.ALLOWED_ORIGINS || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return allowed.includes(origin);
  } catch {
    return false;
  }
}

const MAGIC_BYTES: Record<string, (buf: Uint8Array) => boolean> = {
  "image/jpeg": (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": (b) =>
    b.length >= 4 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  "image/webp": (b) =>
    b.length >= 12 &&
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50,
  "application/pdf": (b) =>
    b.length >= 5 &&
    b[0] === 0x25 &&
    b[1] === 0x50 &&
    b[2] === 0x44 &&
    b[3] === 0x46 &&
    b[4] === 0x2d,
};

export async function validateUploadedFile(
  file: File,
  allowedMimes: string[],
  maxBytes = 5 * 1024 * 1024
): Promise<{ ok: true; buffer: Buffer } | { ok: false; error: string }> {
  if (file.size <= 0 || file.size > maxBytes) {
    return { ok: false, error: `File must be between 1 byte and ${Math.round(maxBytes / (1024 * 1024))} MB.` };
  }

  if (!allowedMimes.includes(file.type)) {
    return { ok: false, error: "Unsupported file type." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const checker = MAGIC_BYTES[file.type];
  if (!checker || !checker(buffer)) {
    return { ok: false, error: "File signature does not match its declared type." };
  }

  return { ok: true, buffer };
}

export function logSecurityEvent(
  event: string,
  meta: Record<string, string | number | boolean | undefined> = {}
) {
  const entry = {
    ts: new Date().toISOString(),
    event,
    ...meta,
  };
  console.warn("[SECURITY]", JSON.stringify(entry));
}
