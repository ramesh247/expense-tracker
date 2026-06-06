import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const items = await repository.getReceiptItemsByExpenseId(id);
    return NextResponse.json(items);
  } catch (err) {
    console.error("[GET /api/expenses/:id/receipt-items]", err);
    return NextResponse.json({ error: "Failed to fetch receipt items" }, { status: 500 });
  }
}
