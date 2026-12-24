import { NextResponse } from "next/server";
import { readFinance, writeFinance } from "@/lib/store";

export const dynamic = "force-dynamic";

function cleanEntry(input, id) {
  const amount = Number(input.amount);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error("Tutar geçersiz.");
  }
  const type = input.type === "gider" ? "gider" : "gelir";
  return {
    id: id || crypto.randomUUID(),
    date: String(input.date || "").slice(0, 10) || new Date().toISOString().slice(0, 10),
    type,
    category: String(input.category || "Diğer").slice(0, 80),
    description: String(input.description || "").slice(0, 240),
    amount
  };
}

export async function GET() {
  return NextResponse.json(await readFinance());
}

export async function POST(request) {
  const body = await request.json();
  const finance = await readFinance();
  try {
    finance.entries.unshift(cleanEntry(body));
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json(await writeFinance(finance));
}

export async function PUT(request) {
  const body = await request.json();
  const finance = await readFinance();
  const index = finance.entries.findIndex((entry) => entry.id === body.id);
  if (index < 0) return NextResponse.json({ error: "Kayıt bulunamadı." }, { status: 404 });
  try {
    finance.entries[index] = cleanEntry(body, body.id);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return NextResponse.json(await writeFinance(finance));
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const finance = await readFinance();
  finance.entries = finance.entries.filter((entry) => entry.id !== id);
  return NextResponse.json(await writeFinance(finance));
}
