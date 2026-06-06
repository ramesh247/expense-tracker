"use client";
import { useState } from "react";
import type { Expense } from "@/domain/models";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { Badge, Button, ConfirmDialog, Spinner } from "@/components/ui";

type Props = {
  expenses: Expense[];
  isLoading: boolean;
  onEdit: (id: string) => void;
  onDelete: (id: string) => Promise<void>;
  onViewItems: (id: string, merchantName: string | null) => void;
};

const ReceiptIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

export function ExpenseTable({ expenses, isLoading, onEdit, onDelete, onViewItems }: Props) {
  const [confirmDelete, setConfirmDelete] = useState<Expense | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await onDelete(confirmDelete.id);
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl ring-1 ring-slate-200/80 p-12 flex justify-center shadow-sm">
        <Spinner className="w-8 h-8 text-indigo-500" />
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-xl ring-1 ring-slate-200/80 p-16 text-center shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-700">No expenses found</p>
        <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or add a new expense.</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="bg-white rounded-xl ring-1 ring-slate-200/80 shadow-sm overflow-hidden hidden sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Merchant</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Description</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
              <th className="text-right px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
              <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Receipt</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {expenses.map((e) => (
              <tr key={e.id} className="hover:bg-slate-50/70 transition-colors group">
                <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap text-xs font-medium">{formatDate(e.expenseDate)}</td>
                <td className="px-5 py-3.5 text-slate-900 font-semibold">{e.merchantName ?? "—"}</td>
                <td className="px-5 py-3.5 text-slate-600 max-w-[200px]">
                  <div className="truncate text-sm">{e.description}</div>
                  {e.notes && <div className="text-xs text-slate-400 truncate mt-0.5">{e.notes}</div>}
                </td>
                <td className="px-5 py-3.5"><Badge category={e.category} /></td>
                <td className="px-5 py-3.5 text-right font-bold text-slate-900 whitespace-nowrap tabular-nums">
                  {formatCurrency(e.amount)}
                </td>
                <td className="px-5 py-3.5 text-center">
                  {e.receiptId ? (
                    <button
                      onClick={() => onViewItems(e.id, e.merchantName)}
                      className="text-slate-400 hover:text-indigo-600 transition-colors inline-flex items-center justify-center"
                      title="View receipt items"
                    >
                      <ReceiptIcon />
                    </button>
                  ) : (
                    <span className="text-slate-200">—</span>
                  )}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-1 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button size="sm" variant="ghost" onClick={() => onEdit(e.id)}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(e)} className="text-red-500 hover:text-red-700 hover:bg-red-50">Delete</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="sm:hidden space-y-3">
        {expenses.map((e) => (
          <div key={e.id} className="bg-white rounded-xl ring-1 ring-slate-200/80 p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-slate-900">{e.merchantName ?? e.description}</span>
                  {e.receiptId && (
                    <button onClick={() => onViewItems(e.id, e.merchantName)} className="text-slate-400 hover:text-indigo-600">
                      <ReceiptIcon />
                    </button>
                  )}
                </div>
                {e.merchantName && <p className="text-sm text-slate-500 truncate mt-0.5">{e.description}</p>}
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-slate-400">{formatDate(e.expenseDate)}</span>
                  <Badge category={e.category} />
                </div>
                {e.notes && <p className="text-xs text-slate-400 mt-0.5 truncate">{e.notes}</p>}
              </div>
              <span className="font-bold text-slate-900 text-base whitespace-nowrap tabular-nums">{formatCurrency(e.amount)}</span>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
              <Button size="sm" variant="secondary" onClick={() => onEdit(e.id)} className="flex-1">Edit</Button>
              <Button size="sm" variant="danger" onClick={() => setConfirmDelete(e)} className="flex-1">Delete</Button>
            </div>
          </div>
        ))}
      </div>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete Expense"
          message={`Are you sure you want to delete "${confirmDelete.description}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
          loading={deleting}
        />
      )}
    </>
  );
}
