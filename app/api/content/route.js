import { NextResponse } from "next/server";
import { readSite, writeSite } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const site = await readSite();
  return NextResponse.json(site);
}

export async function PUT(request) {
  const body = await request.json();
  const saved = await writeSite(body);
  return NextResponse.json(saved);
}
