import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";
import { ExpenseService } from "@/domain/services/ExpenseService";
import { validateCreateExpense } from "@/lib/validation/schemas";
import type { FilterState } from "@/domain/models";

const service = new ExpenseService(repository);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const filters: Partial<FilterState> = {
      search: searchParams.get("search") ?? "",
      category: searchParams.get("category") ?? "",
      dateFrom: searchParams.get("dateFrom") ?? "",
      dateTo: searchParams.get("dateTo") ?? "",
      quickFilter:
        (searchParams.get("quickFilter") as FilterState["quickFilter"]) ??
        "all",
    };

    const hasFilters = Object.values(filters).some((v) => v && v !== "all");
    const expenses = hasFilters
      ? await service.getFilteredExpenses(filters)
      : await service.getAllExpenses();

    return NextResponse.json(expenses);
  } catch (err) {
    console.error("[GET /api/expenses]", err);
    return NextResponse.json({ error: "Failed to fetch expenses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { valid, errors, input } = validateCreateExpense(body);

    if (!valid || !input) {
      return NextResponse.json({ error: "Validation failed", errors }, { status: 400 });
    }

    const expense = await service.createExpense(input);

    // Create receipt items if provided (receipt-linked flow)
    if (body.receiptItems && Array.isArray(body.receiptItems) && body.receiptItems.length > 0 && expense.receiptId) {
      await repository.createReceiptItems(
        body.receiptItems
          .filter((item: { name: string }) => item.name?.trim())
          .map((item: { name: string; quantity: number | null; unitPrice: number | null; totalPrice: number | null; category: string | null }) => ({
            receiptId: expense.receiptId!,
            expenseId: expense.id,
            name: item.name.trim(),
            quantity: item.quantity ?? null,
            unitPrice: item.unitPrice ?? null,
            totalPrice: item.totalPrice ?? null,
            category: item.category ?? null,
          }))
      );
    }

    return NextResponse.json(expense, { status: 201 });
  } catch (err) {
    console.error("[POST /api/expenses]", err);
    return NextResponse.json({ error: "Failed to create expense" }, { status: 500 });
  }
}
