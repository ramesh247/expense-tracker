import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";

export async function GET() {
  try {
    const items = await repository.getAllReceiptItems();
    return NextResponse.json(items);
  } catch (err) {
    console.error("[GET /api/receipt-items]", err);
    return NextResponse.json({ error: "Failed to fetch receipt items" }, { status: 500 });
  }
}
