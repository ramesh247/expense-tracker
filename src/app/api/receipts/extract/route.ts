import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";
import {
  extractReceiptData,
  validateReceiptFile,
} from "@/infrastructure/gemini/geminiClient";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    try {
      validateReceiptFile(file.type, file.size);
    } catch (err) {
      return NextResponse.json(
        { error: (err as Error).message },
        { status: 415 }
      );
    }

    const receipt = await repository.createReceipt({
      originalFileName: file.name,
      mimeType: file.type,
      fileSize: file.size,
      extractionStatus: "pending",
    });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    await repository.updateReceipt(receipt.id, {
      extractionStatus: "processing",
    });

    let extractedData;
    try {
      extractedData = await extractReceiptData(buffer, file.type);
    } catch (err) {
      await repository.updateReceipt(receipt.id, {
        extractionStatus: "failed",
      });
      return NextResponse.json(
        {
          error: "Receipt extraction failed",
          detail: (err as Error).message,
        },
        { status: 422 }
      );
    }

    const previewUrl = file.type.startsWith("image/")
      ? `data:${file.type};base64,${buffer.toString("base64")}`
      : null;

    await repository.updateReceipt(receipt.id, {
      extractionStatus: "completed",
      extractedJson: extractedData,
      filePath: previewUrl,
    });

    return NextResponse.json({
      receiptId: receipt.id,
      extractedData,
      previewUrl,
    });
  } catch (err) {
    console.error("[POST /api/receipts/extract]", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
