import { NextResponse } from "next/server";
import { repository } from "@/lib/repository";
import { ExpenseService } from "@/domain/services/ExpenseService";
import { validateUpdateExpense } from "@/lib/validation/schemas";

const service = new ExpenseService(repository);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const expense = await service.getExpenseById(id);
    if (!expense) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }
    return NextResponse.json(expense);
  } catch (err) {
    console.error("[GET /api/expenses/:id]", err);
    return NextResponse.json({ error: "Failed to fetch expense" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await service.getExpenseById(id);
    if (!existing) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    const body = await request.json();
    const { valid, errors, input } = validateUpdateExpense(body);
    if (!valid || !input) {
      return NextResponse.json({ error: "Validation failed", errors }, { status: 400 });
    }

    const updated = await service.updateExpense(id, input);
    return NextResponse.json(updated);
  } catch (err) {
    console.error("[PUT /api/expenses/:id]", err);
    return NextResponse.json({ error: "Failed to update expense" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await service.getExpenseById(id);
    if (!existing) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }
    await service.deleteExpense(id);
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("[DELETE /api/expenses/:id]", err);
    return NextResponse.json({ error: "Failed to delete expense" }, { status: 500 });
  }
}
