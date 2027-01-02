import { createHmac, timingSafeEqual, randomBytes, scryptSync } from "crypto";
import { cookies } from "next/headers";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";

const DATA_DIR = path.join(process.cwd(), "data");
const CMS_PATH = path.join(DATA_DIR, "cms.json");
const COOKIE = "bistar_admin_session";

export type LegalDoc = {
  id: string;
  title: string;
  category: string;
  description: string;
  year: string;
  reference?: string;
  fileUrl: string;
  fileName: string;
  published: boolean;
  order: number;
  updatedAt: string;
};

export type DistributorContent = {
  heading: string;
  copy: string;
  phone: string;
  phoneHref: string;
  email: string;
  ctaLabel: string;
  note: string;
};

export type MediaItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  imageName: string;
  imageUrls?: string[];
  imageNames?: string[];
  thumbnailUrl?: string;
  thumbnailName?: string;
  instagramUrl?: string;
  videoUrl?: string;
  category: string;
  published: boolean;
  order: number;
  createdAt: string;
};

export type CmsData = {
  legalDocs: LegalDoc[];
  distributor: DistributorContent;
  mediaItems: MediaItem[];
};

function ensureData() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(CMS_PATH)) {
    const seed: CmsData = {
      mediaItems: [],
      legalDocs: [
        {
          id: "iso-9001",
          title: "ISO 9001:2015 Quality Management Systems",
          category: "Certification",
          description:
            "Certificate for Bistar Beverages Private Limited covering processing and supply of packaged drinking water, soft drinks, fruit drinks and related beverages.",
          year: "2026",
          reference: "E20260346570 · Valid until 03/03/2029",
          fileUrl: "/documents/company-registration.pdf",
          fileName: "company-registration.pdf",
          published: true,
          order: 1,
          updatedAt: new Date().toISOString(),
        },
        {
          id: "fssai-license",
          title: "FSSAI License",
          category: "License",
          description: "Food Safety and Standards Authority of India license copy.",
          year: "2026",
          fileUrl: "/documents/fssai-license.pdf",
          fileName: "fssai-license.pdf",
          published: true,
          order: 2,
          updatedAt: new Date().toISOString(),
        },
        {
          id: "bistar-brochure",
          title: "Bistar Beverages Brochure",
          category: "Brochure",
          description: "Official company and product brochure.",
          year: "2026",
          fileUrl: "https://heyzine.com/flip-book/f5db04d29a.html",
          fileName: "bistar-brochure.pdf",
          published: true,
          order: 3,
          updatedAt: new Date().toISOString(),
        },
        {
          id: "max-pitch",
          title: "Rewake Premium Water",
          category: "Brochure",
          description: "Product deck for Rewake Premium Water.",
          year: "2026",
          fileUrl: "https://heyzine.com/flip-book/4a9b7bce32.html",
          fileName: "rewake-premium-water.pdf",
          published: true,
          order: 4,
          updatedAt: new Date().toISOString(),
        },
      ],
      distributor: {
        heading: "Distributor Contact",
        copy: "Scan complete. Reach Bistar Beverages for distribution enquiries, supply and partnership.",
        phone: "+91 97147 99001",
        phoneHref: "tel:+919714799001",
        email: "info@bistarwater.com",
        ctaLabel: "Send Enquiry",
        note: "Bistar Beverages Pvt. Ltd. · Rajkot, Gujarat",
      },
    };
    writeFileSync(CMS_PATH, JSON.stringify(seed, null, 2));
  }
}

export function readCms(): CmsData {
  ensureData();

  const data = JSON.parse(
    readFileSync(CMS_PATH, "utf8")
  ) as Partial<CmsData>;

  return {
    ...data,
    legalDocs: data.legalDocs || [],
    distributor: data.distributor as DistributorContent,
    mediaItems: data.mediaItems || [],
  };
}

export function writeCms(data: CmsData) {
  ensureData();
  writeFileSync(CMS_PATH, JSON.stringify(data, null, 2));
}

function secret() {
  return process.env.ADMIN_SESSION_SECRET || "bistar-dev-session-change-me";
}

function adminPassword() {
  return process.env.ADMIN_PASSWORD || "bistar-admin-change-me";
}

export function verifyPassword(password: string) {
  const expected = adminPassword();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  if (passwordHash) {
    return verifyHashedPassword(password, passwordHash);
  }

  if (process.env.NODE_ENV === "production") {
    return false;
  }

  const a = Buffer.from(password);
  const b = Buffer.from(expected);

  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyHashedPassword(password: string, storedHash: string) {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;

  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");

  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

type SessionPayload = {
  userId: string;
  expiresAt: number;
};

function signPayload(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

export function createSessionToken(userId: string) {
  const payload: SessionPayload = {
    userId,
    expiresAt: Date.now() + 12 * 60 * 60 * 1000,
  };

  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${signPayload(encoded)}`;
}

function readSessionToken(token?: string): SessionPayload | null {
  if (!token) return null;

  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;

  const expected = signPayload(encoded);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);

  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionPayload;

    if (!payload.userId || !payload.expiresAt || payload.expiresAt < Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function verifySessionToken(token: string | undefined) {
  return readSessionToken(token) !== null;
}

export async function getCurrentUser() {
  const jar = await cookies();
  const session = readSessionToken(jar.get(COOKIE)?.value);

  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive) return null;

  return user;
}

// Existing CMS write APIs: only Main Admin can access.
export async function isAdminAuthenticated() {
  const user = await getCurrentUser();
  return user?.role === "ADMIN";
}

export { COOKIE as ADMIN_COOKIE };
