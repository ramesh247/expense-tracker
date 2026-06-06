import type { IExpenseRepository } from "@/domain/repositories/IExpenseRepository";
import type {
  Receipt,
  ReceiptItem,
  Expense,
  CreateExpenseInput,
  ExpenseCategory,
} from "@/domain/models";
import {
  extractReceiptData,
  validateReceiptFile,
} from "@/infrastructure/gemini/geminiClient";

type ReviewItem = {
  name: string;
  quantity: number | null;
  unitPrice: number | null;
  totalPrice: number | null;
  category: string | null;
};

export type ConfirmReceiptInput = {
  merchantName: string | null;
  description: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
  notes: string | null;
  receiptId: string;
  receiptItems: ReviewItem[];
};

export class ReceiptService {
  constructor(private repo: IExpenseRepository) {}

  async processReceiptFile(
    buffer: Buffer,
    fileName: string,
    mimeType: string,
    fileSize: number
  ): Promise<{ receipt: Receipt; previewUrl: string }> {
    validateReceiptFile(mimeType, fileSize);

    const receipt = await this.repo.createReceipt({
      originalFileName: fileName,
      mimeType,
      fileSize,
      extractionStatus: "pending",
    });

    await this.repo.updateReceipt(receipt.id, {
      extractionStatus: "processing",
    });

    let extractedData;
    try {
      extractedData = await extractReceiptData(buffer, mimeType);
    } catch (err) {
      await this.repo.updateReceipt(receipt.id, {
        extractionStatus: "failed",
      });
      throw err;
    }

    const base64 = buffer.toString("base64");
    const previewUrl = mimeType.startsWith("image/")
      ? `data:${mimeType};base64,${base64}`
      : "";

    const updated = await this.repo.updateReceipt(receipt.id, {
      extractionStatus: "completed",
      extractedJson: extractedData,
      filePath: previewUrl || null,
    });

    return { receipt: updated, previewUrl };
  }

  async confirmReceipt(
    input: ConfirmReceiptInput
  ): Promise<{ expense: Expense; receiptItems: ReceiptItem[] }> {
    const expenseInput: CreateExpenseInput = {
      merchantName: input.merchantName,
      description: input.description,
      amount: input.amount,
      category: input.category,
      expenseDate: input.expenseDate,
      notes: input.notes,
      receiptId: input.receiptId,
    };

    const expense = await this.repo.createExpense(expenseInput);

    let receiptItems: ReceiptItem[] = [];
    if (input.receiptItems.length > 0) {
      receiptItems = await this.repo.createReceiptItems(
        input.receiptItems
          .filter((item) => item.name.trim())
          .map((item) => ({
            receiptId: input.receiptId,
            expenseId: expense.id,
            name: item.name.trim(),
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
            category: item.category as ExpenseCategory | null,
          }))
      );
    }

    return { expense, receiptItems };
  }
}
