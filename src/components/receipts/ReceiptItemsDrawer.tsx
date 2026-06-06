"use client";
import { useEffect, useState } from "react";
import type { ReceiptItem } from "@/domain/models";
import { formatCurrency } from "@/lib/utils/formatters";
import { Badge, Button, Spinner } from "@/components/ui";

type Props = {
  expenseId: string;
  merchantName: string | null;
  onClose: () => void;
};

export function ReceiptItemsDrawer({ expenseId, merchantName, onClose }: Props) {
  const [items, setItems] = useState<ReceiptItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/expenses/${expenseId}/receipt-items`)
      .then((r) => r.json())
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setError("Failed to load receipt items"))
      .finally(() => setLoading(false));
  }, [expenseId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const total = items.reduce((sum, i) => sum + (i.totalPrice ?? 0), 0);

  return (
    <>
      <div
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside className="fixed right-0 top-0 h-full z-50 w-full max-w-md bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Receipt Items</h2>
            {merchantName && (
              <p className="text-sm text-gray-500">{merchantName}</p>
            )}
          </div>
          <Button variant="ghost" onClick={onClose} className="text-gray-400 !px-2">✕</Button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner className="w-8 h-8 text-indigo-600" />
            </div>
          ) : error ? (
            <p className="text-sm text-red-600 text-center py-8">{error}</p>
          ) : items.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              No line items found for this expense.
            </p>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-2.5 border-b border-gray-100 last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {item.quantity != null && (
                        <span className="text-xs text-gray-400">
                          Qty: {item.quantity}
                          {item.unitPrice != null ? ` × ${formatCurrency(item.unitPrice)}` : ""}
                        </span>
                      )}
                      {item.category && <Badge category={item.category} />}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                    {item.totalPrice != null ? formatCurrency(item.totalPrice) : "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {!loading && items.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-gray-700">Items Total</span>
              <span className="text-gray-900">{formatCurrency(total)}</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">{items.length} item{items.length !== 1 ? "s" : ""} from receipt</p>
          </div>
        )}
      </aside>
    </>
  );
}
