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

export interface IExpenseRepository {
  getAllExpenses(): Promise<Expense[]>;
  getExpenseById(id: string): Promise<Expense | null>;
  createExpense(input: CreateExpenseInput): Promise<Expense>;
  updateExpense(id: string, input: UpdateExpenseInput): Promise<Expense>;
  deleteExpense(id: string): Promise<void>;

  createReceipt(input: CreateReceiptInput): Promise<Receipt>;
  getReceiptById(id: string): Promise<Receipt | null>;
  updateReceipt(id: string, input: UpdateReceiptInput): Promise<Receipt>;

  createReceiptItems(items: CreateReceiptItemInput[]): Promise<ReceiptItem[]>;
  getReceiptItemsByExpenseId(expenseId: string): Promise<ReceiptItem[]>;
  getReceiptItemsByReceiptId(receiptId: string): Promise<ReceiptItem[]>;
  getAllReceiptItems(): Promise<ReceiptItem[]>;
}
