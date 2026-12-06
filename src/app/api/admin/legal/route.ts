import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { isAdminAuthenticated, readCms, writeCms, type LegalDoc } from "@/lib/cms";

export async function GET() {
  const cms = readCms();
  const admin = await isAdminAuthenticated();
  const docs = admin ? cms.legalDocs : cms.legalDocs.filter((d) => d.published);
  return NextResponse.json({ docs: docs.sort((a, b) => a.order - b.order) });
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await req.formData();
  const title = String(form.get("title") || "").trim();
  const category = String(form.get("category") || "Document").trim();
  const description = String(form.get("description") || "").trim();
  const year = String(form.get("year") || "").trim();
  const reference = String(form.get("reference") || "").trim();
  const published = String(form.get("published") || "true") === "true";
  const file = form.get("file");

  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });

  let fileUrl = "";
  let fileName = "";
  if (file && typeof file === "object" && "arrayBuffer" in file) {
    const blob = file as File;
    const bytes = Buffer.from(await blob.arrayBuffer());
    const safe = blob.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const uploads = path.join(process.cwd(), "public", "documents", "uploads");
    await mkdir(uploads, { recursive: true });
    fileName = `${Date.now()}-${safe}`;
    await writeFile(path.join(uploads, fileName), bytes);
    fileUrl = `/documents/uploads/${fileName}`;
  }

  const cms = readCms();
  const doc: LegalDoc = {
    id: randomUUID(),
    title,
    category,
    description,
    year,
    reference: reference || undefined,
    fileUrl,
    fileName,
    published,
    order: cms.legalDocs.length + 1,
    updatedAt: new Date().toISOString(),
  };
  cms.legalDocs.push(doc);
  writeCms(cms);
  return NextResponse.json({ doc });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const cms = readCms();
  const idx = cms.legalDocs.findIndex((d) => d.id === body.id);
  if (idx < 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  cms.legalDocs[idx] = {
    ...cms.legalDocs[idx],
    title: body.title ?? cms.legalDocs[idx].title,
    category: body.category ?? cms.legalDocs[idx].category,
    description: body.description ?? cms.legalDocs[idx].description,
    year: body.year ?? cms.legalDocs[idx].year,
    reference: body.reference ?? cms.legalDocs[idx].reference,
    published: typeof body.published === "boolean" ? body.published : cms.legalDocs[idx].published,
    order: typeof body.order === "number" ? body.order : cms.legalDocs[idx].order,
    updatedAt: new Date().toISOString(),
  };
  writeCms(cms);
  return NextResponse.json({ doc: cms.legalDocs[idx] });
}

export async function DELETE(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const cms = readCms();
  cms.legalDocs = cms.legalDocs.filter((d) => d.id !== id);
  writeCms(cms);
  return NextResponse.json({ ok: true });
}
