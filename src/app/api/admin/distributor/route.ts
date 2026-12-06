import { NextResponse } from "next/server";
import { isAdminAuthenticated, readCms, writeCms } from "@/lib/cms";

export async function GET() {
  const cms = readCms();
  return NextResponse.json({ distributor: cms.distributor });
}

export async function PUT(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const cms = readCms();
  cms.distributor = {
    heading: String(body.heading ?? cms.distributor.heading),
    copy: String(body.copy ?? cms.distributor.copy),
    phone: String(body.phone ?? cms.distributor.phone),
    phoneHref: String(body.phoneHref ?? cms.distributor.phoneHref),
    email: String(body.email ?? cms.distributor.email),
    ctaLabel: String(body.ctaLabel ?? cms.distributor.ctaLabel),
    note: String(body.note ?? cms.distributor.note),
  };
  writeCms(cms);
  return NextResponse.json({ distributor: cms.distributor });
}
