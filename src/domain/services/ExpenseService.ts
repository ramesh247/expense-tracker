import type { IExpenseRepository } from "@/domain/repositories/IExpenseRepository";
import type {
  Expense,
  CreateExpenseInput,
  UpdateExpenseInput,
  FilterState,
  ExpenseSummary,
} from "@/domain/models";
import { computeSummary } from "@/lib/utils/formatters";

export class ExpenseService {
  constructor(private repo: IExpenseRepository) {}

  async getAllExpenses(): Promise<Expense[]> {
    return this.repo.getAllExpenses();
  }

  async getFilteredExpenses(filters: Partial<FilterState>): Promise<Expense[]> {
    let expenses = await this.repo.getAllExpenses();

    const todayStr = new Date().toISOString().split("T")[0];

    if (filters.quickFilter && filters.quickFilter !== "all") {
      let startStr: string;
      if (filters.quickFilter === "today") {
        startStr = todayStr;
      } else if (filters.quickFilter === "week") {
        const d = new Date();
        d.setDate(d.getDate() - 6);
        startStr = d.toISOString().split("T")[0];
      } else {
        const d = new Date();
        d.setDate(1);
        startStr = d.toISOString().split("T")[0];
      }
      expenses = expenses.filter(
        (e) => e.expenseDate >= startStr && e.expenseDate <= todayStr
      );
    } else {
      if (filters.dateFrom) {
        expenses = expenses.filter((e) => e.expenseDate >= filters.dateFrom!);
      }
      if (filters.dateTo) {
        expenses = expenses.filter((e) => e.expenseDate <= filters.dateTo!);
      }
    }

    if (filters.category) {
      expenses = expenses.filter((e) => e.category === filters.category);
    }

    if (filters.search) {
      const q = filters.search.toLowerCase();
      const matched = new Set<string>();
      const unmatched: Expense[] = [];

      for (const e of expenses) {
        if (
          e.merchantName?.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.notes?.toLowerCase().includes(q)
        ) {
          matched.add(e.id);
        } else {
          unmatched.push(e);
        }
      }

      for (const e of unmatched) {
        if (e.receiptId) {
          const items = await this.repo.getReceiptItemsByExpenseId(e.id);
          if (items.some((item) => item.name.toLowerCase().includes(q))) {
            matched.add(e.id);
          }
        }
      }

      expenses = expenses.filter((e) => matched.has(e.id));
    }

    return expenses;
  }

  async getExpenseById(id: string): Promise<Expense | null> {
    return this.repo.getExpenseById(id);
  }

  async createExpense(input: CreateExpenseInput): Promise<Expense> {
    return this.repo.createExpense(input);
  }

  async updateExpense(id: string, input: UpdateExpenseInput): Promise<Expense> {
    return this.repo.updateExpense(id, input);
  }

  async deleteExpense(id: string): Promise<void> {
    return this.repo.deleteExpense(id);
  }

  async getSummary(expenses: Expense[]): Promise<ExpenseSummary> {
    return computeSummary(expenses);
  }
}
