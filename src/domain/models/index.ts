export type ExpenseCategory =
  | "Groceries"
  | "Dining"
  | "Transportation"
  | "Housing"
  | "Utilities"
  | "Shopping"
  | "Entertainment"
  | "Healthcare"
  | "Education"
  | "Travel"
  | "Personal Care"
  | "Other";

export type ExtractionStatus = "pending" | "processing" | "completed" | "failed";

export type Expense = {
  id: string;
  merchantName: string | null;
  description: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
  notes: string | null;
  receiptId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ExtractedReceiptItem = {
  name: string;
  quantity: number | null;
  unitPrice: number | null;
  totalPrice: number | null;
  category: string | null;
};

export type ExtractedReceipt = {
  merchantName: string | null;
  receiptDate: string | null;
  subtotal: number | null;
  tax: number | null;
  tip: number | null;
  total: number | null;
  currency: string | null;
  paymentMethod: string | null;
  category: string | null;
  items: ExtractedReceiptItem[];
  notes: string | null;
};

export type Receipt = {
  id: string;
  originalFileName: string;
  storedFileName: string | null;
  filePath: string | null;
  mimeType: string;
  fileSize: number;
  extractionStatus: ExtractionStatus;
  extractedJson: ExtractedReceipt | null;
  createdAt: string;
  updatedAt: string;
};

export type ReceiptItem = {
  id: string;
  receiptId: string;
  expenseId: string;
  name: string;
  quantity: number | null;
  unitPrice: number | null;
  totalPrice: number | null;
  category: ExpenseCategory | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateExpenseInput = {
  merchantName?: string | null;
  description: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
  notes?: string | null;
  receiptId?: string | null;
};

export type UpdateExpenseInput = Partial<CreateExpenseInput>;

export type CreateReceiptInput = {
  originalFileName: string;
  storedFileName?: string | null;
  filePath?: string | null;
  mimeType: string;
  fileSize: number;
  extractionStatus?: ExtractionStatus;
  extractedJson?: ExtractedReceipt | null;
};

export type UpdateReceiptInput = Partial<{
  storedFileName: string | null;
  filePath: string | null;
  extractionStatus: ExtractionStatus;
  extractedJson: ExtractedReceipt | null;
}>;

export type CreateReceiptItemInput = {
  receiptId: string;
  expenseId: string;
  name: string;
  quantity?: number | null;
  unitPrice?: number | null;
  totalPrice?: number | null;
  category?: ExpenseCategory | null;
};

export type ExpenseSummary = {
  totalAmount: number;
  transactionCount: number;
  highestExpense: Expense | null;
  byCategory: Record<string, number>;
};

export type FilterState = {
  search: string;
  category: string;
  dateFrom: string;
  dateTo: string;
  quickFilter: "today" | "week" | "month" | "all";
};
