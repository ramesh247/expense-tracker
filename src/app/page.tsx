"use client";
import { useState, useReducer, useEffect, useMemo, useCallback } from "react";
import type { Expense, ReceiptItem, ExtractedReceipt, FilterState, ExpenseSummary } from "@/domain/models";
import { computeSummary } from "@/lib/utils/formatters";
import { Button } from "@/components/ui";
import { DashboardSummary } from "@/components/dashboard/DashboardSummary";
import { FilterBar } from "@/components/filters/FilterBar";
import { ExpenseTable } from "@/components/expenses/ExpenseTable";
import { AddExpenseModal } from "@/components/expenses/AddExpenseModal";
import { EditExpenseModal } from "@/components/expenses/EditExpenseModal";
import { UploadReceiptModal } from "@/components/receipts/UploadReceiptModal";
import { ReceiptReviewForm } from "@/components/receipts/ReceiptReviewForm";
import { ReceiptItemsDrawer } from "@/components/receipts/ReceiptItemsDrawer";

// ─── Modal state machine ─────────────────────────────────────────────────────

type ModalState =
  | { type: "none" }
  | { type: "addExpense" }
  | { type: "editExpense"; expenseId: string }
  | { type: "uploadReceipt" }
  | { type: "reviewReceipt"; receiptId: string; extractedData: ExtractedReceipt; fileName: string; previewUrl: string | null }
  | { type: "viewItems"; expenseId: string; merchantName: string | null };

type ModalAction =
  | { type: "OPEN_ADD" }
  | { type: "OPEN_EDIT"; expenseId: string }
  | { type: "OPEN_UPLOAD" }
  | { type: "OPEN_REVIEW"; receiptId: string; extractedData: ExtractedReceipt; fileName: string; previewUrl: string | null }
  | { type: "OPEN_ITEMS"; expenseId: string; merchantName: string | null }
  | { type: "CLOSE" };

function modalReducer(_state: ModalState, action: ModalAction): ModalState {
  switch (action.type) {
    case "OPEN_ADD": return { type: "addExpense" };
    case "OPEN_EDIT": return { type: "editExpense", expenseId: action.expenseId };
    case "OPEN_UPLOAD": return { type: "uploadReceipt" };
    case "OPEN_REVIEW": return {
      type: "reviewReceipt",
      receiptId: action.receiptId,
      extractedData: action.extractedData,
      fileName: action.fileName,
      previewUrl: action.previewUrl,
    };
    case "OPEN_ITEMS": return { type: "viewItems", expenseId: action.expenseId, merchantName: action.merchantName };
    case "CLOSE": return { type: "none" };
  }
}

// ─── Toast ───────────────────────────────────────────────────────────────────

type Toast = { id: number; message: string; kind: "success" | "error" };
let toastId = 0;

// ─── Default filters ──────────────────────────────────────────────────────────

const DEFAULT_FILTERS: FilterState = {
  search: "",
  category: "",
  dateFrom: "",
  dateTo: "",
  quickFilter: "all",
};

// ─── Main page ────────────────────────────────────────────────────────────────

export default function Page() {
  const [modal, dispatch] = useReducer(modalReducer, { type: "none" });
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([]);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // ── Data loading ────────────────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    try {
      const [expRes, itemRes] = await Promise.all([
        fetch("/api/expenses"),
        fetch("/api/receipt-items"),
      ]);
      const [expData, itemData] = await Promise.all([expRes.json(), itemRes.json()]);
      setExpenses(Array.isArray(expData) ? expData : []);
      setReceiptItems(Array.isArray(itemData) ? itemData : []);
    } catch {
      addToast("Failed to load data. Please refresh.", "error");
    }
  }, []);

  useEffect(() => {
    loadData().finally(() => setLoading(false));
  }, [loadData]);

  // ── Toast helpers ───────────────────────────────────────────────────────────

  const addToast = (message: string, kind: Toast["kind"]) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  };

  // ── Client-side filtering ───────────────────────────────────────────────────

  const itemsByExpenseId = useMemo(() => {
    const map = new Map<string, ReceiptItem[]>();
    for (const item of receiptItems) {
      if (!map.has(item.expenseId)) map.set(item.expenseId, []);
      map.get(item.expenseId)!.push(item);
    }
    return map;
  }, [receiptItems]);

  const filteredExpenses = useMemo(() => {
    let result = [...expenses];

    const todayStr = new Date().toISOString().split("T")[0];

    if (filters.quickFilter !== "all") {
      let startStr: string;
      const d = new Date();
      if (filters.quickFilter === "today") {
        startStr = todayStr;
      } else if (filters.quickFilter === "week") {
        d.setDate(d.getDate() - 6);
        startStr = d.toISOString().split("T")[0];
      } else {
        d.setDate(1);
        startStr = d.toISOString().split("T")[0];
      }
      result = result.filter((e) => e.expenseDate >= startStr && e.expenseDate <= todayStr);
    } else {
      if (filters.dateFrom) result = result.filter((e) => e.expenseDate >= filters.dateFrom);
      if (filters.dateTo) result = result.filter((e) => e.expenseDate <= filters.dateTo);
    }

    if (filters.category) result = result.filter((e) => e.category === filters.category);

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter((e) => {
        if (
          e.merchantName?.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          e.notes?.toLowerCase().includes(q)
        ) return true;
        const items = itemsByExpenseId.get(e.id) ?? [];
        return items.some((i) => i.name.toLowerCase().includes(q));
      });
    }

    return result;
  }, [expenses, filters, itemsByExpenseId]);

  const summary: ExpenseSummary = useMemo(
    () => computeSummary(filteredExpenses),
    [filteredExpenses]
  );

  // ── CRUD handlers ───────────────────────────────────────────────────────────

  const handleCreate = async (data: Record<string, unknown>) => {
    const res = await fetch("/api/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to save expense");
    }
    await loadData();
    dispatch({ type: "CLOSE" });
    addToast("Expense saved successfully", "success");
  };

  const handleUpdate = async (id: string, data: Record<string, unknown>) => {
    const res = await fetch(`/api/expenses/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to update expense");
    }
    await loadData();
    dispatch({ type: "CLOSE" });
    addToast("Expense updated", "success");
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete expense");
    await loadData();
    addToast("Expense deleted", "success");
  };

  // ── Render ──────────────────────────────────────────────────────────────────

  const editExpense =
    modal.type === "editExpense"
      ? (expenses.find((e) => e.id === modal.expenseId) ?? null)
      : null;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-500 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold text-white tracking-tight">Expense Tracker</h1>
              <p className="text-[10px] text-slate-400 hidden sm:block leading-none mt-0.5">Powered by Gemini AI</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => dispatch({ type: "OPEN_UPLOAD" })}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 border border-slate-700 rounded-lg hover:border-slate-500 hover:text-white transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span className="hidden sm:inline">Upload Receipt</span>
              <span className="sm:hidden">Upload</span>
            </button>
            <button
              onClick={() => dispatch({ type: "OPEN_ADD" })}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-500 hover:bg-indigo-400 text-white rounded-lg transition-colors"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Expense
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <DashboardSummary summary={summary} />
        <FilterBar
          filters={filters}
          onChange={setFilters}
          filteredCount={filteredExpenses.length}
          filteredTotal={summary.totalAmount}
        />
        <ExpenseTable
          expenses={filteredExpenses}
          isLoading={loading}
          onEdit={(id) => dispatch({ type: "OPEN_EDIT", expenseId: id })}
          onDelete={handleDelete}
          onViewItems={(id, name) => dispatch({ type: "OPEN_ITEMS", expenseId: id, merchantName: name })}
        />
      </div>

      {/* Modals */}
      {modal.type === "addExpense" && (
        <AddExpenseModal
          onClose={() => dispatch({ type: "CLOSE" })}
          onSubmit={(data) => handleCreate(data as Record<string, unknown>)}
        />
      )}
      {modal.type === "editExpense" && editExpense && (
        <EditExpenseModal
          expense={editExpense}
          onClose={() => dispatch({ type: "CLOSE" })}
          onSubmit={(data) => handleUpdate(modal.expenseId, data as Record<string, unknown>)}
        />
      )}
      {modal.type === "uploadReceipt" && (
        <UploadReceiptModal
          onClose={() => dispatch({ type: "CLOSE" })}
          onExtracted={(receiptId, extractedData, fileName, previewUrl) =>
            dispatch({ type: "OPEN_REVIEW", receiptId, extractedData, fileName, previewUrl })
          }
          onError={(msg) => addToast(msg, "error")}
        />
      )}
      {modal.type === "reviewReceipt" && (
        <ReceiptReviewForm
          receiptId={modal.receiptId}
          extractedData={modal.extractedData}
          fileName={modal.fileName}
          previewUrl={modal.previewUrl}
          onClose={() => dispatch({ type: "CLOSE" })}
          onConfirm={(data) => handleCreate(data as unknown as Record<string, unknown>)}
        />
      )}
      {modal.type === "viewItems" && (
        <ReceiptItemsDrawer
          expenseId={modal.expenseId}
          merchantName={modal.merchantName}
          onClose={() => dispatch({ type: "CLOSE" })}
        />
      )}

      {/* Toast notifications */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 rounded-lg shadow-xl text-sm font-medium pointer-events-auto flex items-center gap-2.5 transition-all ${
              t.kind === "success"
                ? "bg-slate-900 text-white border border-slate-700"
                : "bg-red-600 text-white"
            }`}
          >
            {t.kind === "success" ? (
              <svg className="w-4 h-4 text-emerald-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            )}
            {t.message}
          </div>
        ))}
      </div>
    </main>
  );
}
