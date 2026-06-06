import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const receipt = await repository.getReceiptById(id);
    if (!receipt) {
      return NextResponse.json({ error: "Receipt not found" }, { status: 404 });
    }
    // Strip large base64 filePath from list responses; only keep metadata
    const { filePath: _, ...safeReceipt } = receipt;
    return NextResponse.json(safeReceipt);
  } catch (err) {
    console.error("[GET /api/receipts/:id]", err);
    return NextResponse.json({ error: "Failed to fetch receipt" }, { status: 500 });
  }
}
