import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import type { CreateExpenseInput, UpdateExpenseInput } from "@/domain/models";

export type ValidationError = { field: string; message: string };

export function validateCreateExpense(data: unknown): {
  valid: boolean;
  errors: ValidationError[];
  input?: CreateExpenseInput;
} {
  const errors: ValidationError[] = [];
  const d = data as Record<string, unknown>;

  if (!d.description || typeof d.description !== "string" || !d.description.trim()) {
    errors.push({ field: "description", message: "Description is required" });
  }

  const amount = Number(d.amount);
  if (isNaN(amount) || amount <= 0) {
    errors.push({ field: "amount", message: "Amount must be greater than zero" });
  }

  if (!d.category || !EXPENSE_CATEGORIES.includes(d.category as never)) {
    errors.push({ field: "category", message: "Valid category is required" });
  }

  if (!d.expenseDate || typeof d.expenseDate !== "string" || !d.expenseDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
    errors.push({ field: "expenseDate", message: "Valid date is required (YYYY-MM-DD)" });
  }

  if (errors.length > 0) return { valid: false, errors };

  return {
    valid: true,
    errors: [],
    input: {
      merchantName: d.merchantName ? String(d.merchantName) : null,
      description: String(d.description).trim(),
      amount,
      category: d.category as CreateExpenseInput["category"],
      expenseDate: String(d.expenseDate),
      notes: d.notes ? String(d.notes) : null,
      receiptId: d.receiptId ? String(d.receiptId) : null,
    },
  };
}

export function validateUpdateExpense(data: unknown): {
  valid: boolean;
  errors: ValidationError[];
  input?: UpdateExpenseInput;
} {
  const errors: ValidationError[] = [];
  const d = data as Record<string, unknown>;

  if (d.description !== undefined) {
    if (typeof d.description !== "string" || !d.description.trim()) {
      errors.push({ field: "description", message: "Description cannot be empty" });
    }
  }

  if (d.amount !== undefined) {
    const amount = Number(d.amount);
    if (isNaN(amount) || amount <= 0) {
      errors.push({ field: "amount", message: "Amount must be greater than zero" });
    }
  }

  if (d.category !== undefined && !EXPENSE_CATEGORIES.includes(d.category as never)) {
    errors.push({ field: "category", message: "Valid category is required" });
  }

  if (d.expenseDate !== undefined) {
    if (typeof d.expenseDate !== "string" || !d.expenseDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
      errors.push({ field: "expenseDate", message: "Valid date is required (YYYY-MM-DD)" });
    }
  }

  if (errors.length > 0) return { valid: false, errors };

  const input: UpdateExpenseInput = {};
  if (d.merchantName !== undefined) input.merchantName = d.merchantName ? String(d.merchantName) : null;
  if (d.description !== undefined) input.description = String(d.description).trim();
  if (d.amount !== undefined) input.amount = Number(d.amount);
  if (d.category !== undefined) input.category = d.category as UpdateExpenseInput["category"];
  if (d.expenseDate !== undefined) input.expenseDate = String(d.expenseDate);
  if (d.notes !== undefined) input.notes = d.notes ? String(d.notes) : null;

  return { valid: true, errors: [], input };
}
