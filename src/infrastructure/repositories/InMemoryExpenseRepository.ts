import { randomUUID } from "node:crypto";
import type { IExpenseRepository } from "@/domain/repositories/IExpenseRepository";
import type {
  Expense,
  Receipt,
  ReceiptItem,
  CreateExpenseInput,
  UpdateExpenseInput,
  CreateReceiptInput,
  UpdateReceiptInput,
  CreateReceiptItemInput,
} from "@/domain/models";
import {
  SAMPLE_EXPENSES,
  SAMPLE_RECEIPTS,
  SAMPLE_RECEIPT_ITEMS,
} from "@/data/sample-data";

declare global {
  // eslint-disable-next-line no-var
  var __expenseStore: Map<string, Expense> | undefined;
  // eslint-disable-next-line no-var
  var __receiptStore: Map<string, Receipt> | undefined;
  // eslint-disable-next-line no-var
  var __receiptItemStore: Map<string, ReceiptItem> | undefined;
  // eslint-disable-next-line no-var
  var __seedDone: boolean | undefined;
}

function now(): string {
  return new Date().toISOString();
}

export class InMemoryExpenseRepository implements IExpenseRepository {
  private expenses: Map<string, Expense>;
  private receipts: Map<string, Receipt>;
  private receiptItems: Map<string, ReceiptItem>;

  constructor() {
    this.expenses =
      global.__expenseStore ?? (global.__expenseStore = new Map());
    this.receipts =
      global.__receiptStore ?? (global.__receiptStore = new Map());
    this.receiptItems =
      global.__receiptItemStore ?? (global.__receiptItemStore = new Map());

    if (!global.__seedDone) {
      this.seed();
      global.__seedDone = true;
    }
  }

  private seed(): void {
    for (const e of SAMPLE_EXPENSES) this.expenses.set(e.id, e);
    for (const r of SAMPLE_RECEIPTS) this.receipts.set(r.id, r);
    for (const i of SAMPLE_RECEIPT_ITEMS) this.receiptItems.set(i.id, i);
  }

  async getAllExpenses(): Promise<Expense[]> {
    return Array.from(this.expenses.values()).sort(
      (a, b) => b.expenseDate.localeCompare(a.expenseDate) || b.createdAt.localeCompare(a.createdAt)
    );
  }

  async getExpenseById(id: string): Promise<Expense | null> {
    return this.expenses.get(id) ?? null;
  }

  async createExpense(input: CreateExpenseInput): Promise<Expense> {
    const ts = now();
    const expense: Expense = {
      id: randomUUID(),
      merchantName: input.merchantName ?? null,
      description: input.description,
      amount: input.amount,
      category: input.category,
      expenseDate: input.expenseDate,
      notes: input.notes ?? null,
      receiptId: input.receiptId ?? null,
      createdAt: ts,
      updatedAt: ts,
    };
    this.expenses.set(expense.id, expense);
    return expense;
  }

  async updateExpense(id: string, input: UpdateExpenseInput): Promise<Expense> {
    const existing = this.expenses.get(id);
    if (!existing) throw new Error(`Expense ${id} not found`);
    const updated: Expense = {
      ...existing,
      ...(input.merchantName !== undefined && { merchantName: input.merchantName ?? null }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.amount !== undefined && { amount: input.amount }),
      ...(input.category !== undefined && { category: input.category }),
      ...(input.expenseDate !== undefined && { expenseDate: input.expenseDate }),
      ...(input.notes !== undefined && { notes: input.notes ?? null }),
      ...(input.receiptId !== undefined && { receiptId: input.receiptId ?? null }),
      updatedAt: now(),
    };
    this.expenses.set(id, updated);
    return updated;
  }

  async deleteExpense(id: string): Promise<void> {
    if (!this.expenses.has(id)) throw new Error(`Expense ${id} not found`);
    this.expenses.delete(id);
  }

  async createReceipt(input: CreateReceiptInput): Promise<Receipt> {
    const ts = now();
    const receipt: Receipt = {
      id: randomUUID(),
      originalFileName: input.originalFileName,
      storedFileName: input.storedFileName ?? null,
      filePath: input.filePath ?? null,
      mimeType: input.mimeType,
      fileSize: input.fileSize,
      extractionStatus: input.extractionStatus ?? "pending",
      extractedJson: input.extractedJson ?? null,
      createdAt: ts,
      updatedAt: ts,
    };
    this.receipts.set(receipt.id, receipt);
    return receipt;
  }

  async getReceiptById(id: string): Promise<Receipt | null> {
    return this.receipts.get(id) ?? null;
  }

  async updateReceipt(id: string, input: UpdateReceiptInput): Promise<Receipt> {
    const existing = this.receipts.get(id);
    if (!existing) throw new Error(`Receipt ${id} not found`);
    const updated: Receipt = {
      ...existing,
      ...(input.storedFileName !== undefined && { storedFileName: input.storedFileName }),
      ...(input.filePath !== undefined && { filePath: input.filePath }),
      ...(input.extractionStatus !== undefined && { extractionStatus: input.extractionStatus }),
      ...(input.extractedJson !== undefined && { extractedJson: input.extractedJson }),
      updatedAt: now(),
    };
    this.receipts.set(id, updated);
    return updated;
  }

  async createReceiptItems(items: CreateReceiptItemInput[]): Promise<ReceiptItem[]> {
    const ts = now();
    const created: ReceiptItem[] = items.map((item) => {
      const receiptItem: ReceiptItem = {
        id: randomUUID(),
        receiptId: item.receiptId,
        expenseId: item.expenseId,
        name: item.name,
        quantity: item.quantity ?? null,
        unitPrice: item.unitPrice ?? null,
        totalPrice: item.totalPrice ?? null,
        category: item.category ?? null,
        createdAt: ts,
        updatedAt: ts,
      };
      this.receiptItems.set(receiptItem.id, receiptItem);
      return receiptItem;
    });
    return created;
  }

  async getReceiptItemsByExpenseId(expenseId: string): Promise<ReceiptItem[]> {
    return Array.from(this.receiptItems.values()).filter(
      (item) => item.expenseId === expenseId
    );
  }

  async getReceiptItemsByReceiptId(receiptId: string): Promise<ReceiptItem[]> {
    return Array.from(this.receiptItems.values()).filter(
      (item) => item.receiptId === receiptId
    );
  }

  async getAllReceiptItems(): Promise<ReceiptItem[]> {
    return Array.from(this.receiptItems.values());
  }
}
