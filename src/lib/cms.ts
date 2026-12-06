import { createHmac, timingSafeEqual, randomBytes, scryptSync } from "crypto";
import { cookies } from "next/headers";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import path from "path";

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

export type CmsData = {
  legalDocs: LegalDoc[];
  distributor: DistributorContent;
};

function ensureData() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
  if (!existsSync(CMS_PATH)) {
    const seed: CmsData = {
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
          fileUrl: "/documents/bistar-brochure.pdf",
          fileName: "bistar-brochure.pdf",
          published: true,
          order: 3,
          updatedAt: new Date().toISOString(),
        },
        {
          id: "max-pitch",
          title: "Max Beverages Product Pitch",
          category: "Brochure",
          description: "Product deck for Max Beverages and premium water segments.",
          year: "2026",
          fileUrl: "/documents/max-product-pitch.pdf",
          fileName: "max-product-pitch.pdf",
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
  return JSON.parse(readFileSync(CMS_PATH, "utf8")) as CmsData;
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
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function createSessionToken() {
  const payload = `${Date.now()}.${randomBytes(8).toString("hex")}`;
  const sig = createHmac("sha256", secret()).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [ts, nonce, sig] = parts;
  const payload = `${ts}.${nonce}`;
  const expected = createHmac("sha256", secret()).update(payload).digest("hex");
  try {
    return timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated() {
  const jar = await cookies();
  return verifySessionToken(jar.get(COOKIE)?.value);
}

export { COOKIE as ADMIN_COOKIE };

/** Hash helper kept for future password hashing upgrades */
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}
