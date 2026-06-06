"use client";
import { useState } from "react";
import type { ExtractedReceipt, ExpenseCategory } from "@/domain/models";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import { Modal, Button, Input, Select, Textarea } from "@/components/ui";
import { formatCurrency } from "@/lib/utils/formatters";

type ReviewItem = {
  _id: string;
  name: string;
  quantity: number | null;
  unitPrice: number | null;
  totalPrice: number | null;
  category: string | null;
};

type SubmitData = {
  merchantName: string | null;
  description: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
  notes: string | null;
  receiptId: string;
  receiptItems: Omit<ReviewItem, "_id">[];
};

type Props = {
  receiptId: string;
  extractedData: ExtractedReceipt;
  fileName: string;
  previewUrl: string | null;
  onClose: () => void;
  onConfirm: (data: SubmitData) => Promise<void>;
};

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

let _counter = 0;
const uid = () => `item-${++_counter}`;

export function ReceiptReviewForm({
  receiptId,
  extractedData,
  fileName,
  previewUrl,
  onClose,
  onConfirm,
}: Props) {
  const [merchantName, setMerchantName] = useState(extractedData.merchantName ?? "");
  const [expenseDate, setExpenseDate] = useState(extractedData.receiptDate ?? todayStr());
  const [description, setDescription] = useState(
    extractedData.merchantName ? `Receipt from ${extractedData.merchantName}` : "Receipt purchase"
  );
  const [amount, setAmount] = useState(extractedData.total != null ? String(extractedData.total) : "");
  const [category, setCategory] = useState<ExpenseCategory>(
    (EXPENSE_CATEGORIES.includes(extractedData.category as ExpenseCategory)
      ? extractedData.category
      : "Other") as ExpenseCategory
  );
  const [notes, setNotes] = useState(extractedData.notes ?? "");
  const [items, setItems] = useState<ReviewItem[]>(
    extractedData.items.map((item) => ({
      _id: uid(),
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalPrice: item.totalPrice,
      category: item.category,
    }))
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!description.trim()) errs.description = "Description is required";
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0)
      errs.amount = "Amount must be greater than zero";
    if (!expenseDate) errs.expenseDate = "Date is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleConfirm = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onConfirm({
        merchantName: merchantName.trim() || null,
        description: description.trim(),
        amount: Number(amount),
        category,
        expenseDate,
        notes: notes.trim() || null,
        receiptId,
        receiptItems: items
          .filter((i) => i.name.trim())
          .map(({ _id: _, ...rest }) => rest),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const addItem = () =>
    setItems((prev) => [
      ...prev,
      { _id: uid(), name: "", quantity: null, unitPrice: null, totalPrice: null, category: null },
    ]);

  const removeItem = (id: string) =>
    setItems((prev) => prev.filter((i) => i._id !== id));

  const updateItem = <K extends keyof ReviewItem>(id: string, field: K, value: ReviewItem[K]) =>
    setItems((prev) => prev.map((i) => (i._id === id ? { ...i, [field]: value } : i)));

  return (
    <Modal title="Review Extracted Receipt" onClose={onClose} size="xl">
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Preview Panel */}
        {previewUrl && (
          <div className="lg:w-72 flex-shrink-0">
            <p className="text-xs text-gray-500 font-medium mb-2">Receipt Preview</p>
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50 max-h-[55vh] overflow-y-auto sticky top-0">
              {previewUrl.startsWith("data:image") ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="Receipt" className="w-full h-auto" />
              ) : (
                <div className="p-6 text-center text-gray-500 text-sm">
                  <div className="text-3xl mb-2">📄</div>
                  <p className="font-medium">{fileName}</p>
                  <p className="text-xs text-gray-400 mt-1">PDF preview not available</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Form Panel */}
        <div className="flex-1 space-y-4 overflow-y-auto max-h-[65vh] pr-1">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Merchant Name"
              value={merchantName}
              onChange={(e) => setMerchantName(e.target.value)}
              placeholder="Store or restaurant name"
            />
            <Input
              label="Date"
              type="date"
              value={expenseDate}
              onChange={(e) => setExpenseDate(e.target.value)}
              error={errors.expenseDate}
              required
            />
          </div>

          <Input
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was this expense for?"
            error={errors.description}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Total Amount ($)"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={errors.amount}
              required
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              required
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>

          {/* Subtotals row */}
          {(extractedData.subtotal != null || extractedData.tax != null || extractedData.tip != null) && (
            <div className="bg-gray-50 rounded-lg px-4 py-3 flex flex-wrap gap-4 text-sm">
              {extractedData.subtotal != null && (
                <span><span className="text-gray-500">Subtotal:</span> <strong>{formatCurrency(extractedData.subtotal)}</strong></span>
              )}
              {extractedData.tax != null && (
                <span><span className="text-gray-500">Tax:</span> <strong>{formatCurrency(extractedData.tax)}</strong></span>
              )}
              {extractedData.tip != null && (
                <span><span className="text-gray-500">Tip:</span> <strong>{formatCurrency(extractedData.tip)}</strong></span>
              )}
              {extractedData.paymentMethod && (
                <span><span className="text-gray-500">Payment:</span> <strong>{extractedData.paymentMethod}</strong></span>
              )}
            </div>
          )}

          {/* Line Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-gray-700">
                Line Items ({items.length})
              </h3>
              <button
                onClick={addItem}
                className="text-xs text-indigo-600 hover:text-indigo-800 font-semibold"
              >
                + Add Item
              </button>
            </div>

            {items.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6 border border-dashed border-gray-200 rounded-lg">
                No items extracted. Click "+ Add Item" to add manually.
              </p>
            ) : (
              <div className="space-y-1.5">
                <div className="grid grid-cols-12 gap-1 text-xs text-gray-500 px-1 mb-1">
                  <span className="col-span-5">Name</span>
                  <span className="col-span-2 text-center">Qty</span>
                  <span className="col-span-2 text-right">Unit $</span>
                  <span className="col-span-2 text-right">Total $</span>
                </div>
                {items.map((item) => (
                  <div
                    key={item._id}
                    className="grid grid-cols-12 gap-1 items-center"
                  >
                    <input
                      className="col-span-5 text-xs border border-gray-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      placeholder="Item name"
                      value={item.name}
                      onChange={(e) => updateItem(item._id, "name", e.target.value)}
                    />
                    <input
                      className="col-span-2 text-xs border border-gray-200 rounded px-2 py-1.5 text-center focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      placeholder="—"
                      type="number"
                      min="0"
                      step="1"
                      value={item.quantity ?? ""}
                      onChange={(e) =>
                        updateItem(item._id, "quantity", e.target.value ? Number(e.target.value) : null)
                      }
                    />
                    <input
                      className="col-span-2 text-xs border border-gray-200 rounded px-2 py-1.5 text-right focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      placeholder="—"
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice ?? ""}
                      onChange={(e) =>
                        updateItem(item._id, "unitPrice", e.target.value ? Number(e.target.value) : null)
                      }
                    />
                    <input
                      className="col-span-2 text-xs border border-gray-200 rounded px-2 py-1.5 text-right focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      placeholder="—"
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.totalPrice ?? ""}
                      onChange={(e) =>
                        updateItem(item._id, "totalPrice", e.target.value ? Number(e.target.value) : null)
                      }
                    />
                    <button
                      onClick={() => removeItem(item._id)}
                      className="col-span-1 text-gray-400 hover:text-red-500 text-lg leading-none text-center"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Textarea
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Any additional notes…"
          />
        </div>
      </div>

      <div className="flex justify-between items-center pt-4 mt-2 border-t border-gray-200">
        <Button variant="secondary" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button onClick={handleConfirm} disabled={submitting}>
          {submitting ? "Saving…" : "Confirm & Save Expense"}
        </Button>
      </div>
    </Modal>
  );
}
