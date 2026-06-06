"use client";
import { useState } from "react";
import type { Expense, ExpenseCategory } from "@/domain/models";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import { Input, Select, Textarea, Button } from "@/components/ui";

export type ExpenseFormValues = {
  merchantName: string;
  description: string;
  amount: string;
  category: ExpenseCategory;
  expenseDate: string;
  notes: string;
};

type Props = {
  initialValues?: Partial<ExpenseFormValues>;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
};

function today(): string {
  return new Date().toISOString().split("T")[0];
}

export function ExpenseForm({ initialValues, onSubmit, onCancel, submitLabel = "Save Expense" }: Props) {
  const [values, setValues] = useState<ExpenseFormValues>({
    merchantName: initialValues?.merchantName ?? "",
    description: initialValues?.description ?? "",
    amount: initialValues?.amount ?? "",
    category: initialValues?.category ?? "Other",
    expenseDate: initialValues?.expenseDate ?? today(),
    notes: initialValues?.notes ?? "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof ExpenseFormValues, string>>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof ExpenseFormValues, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!values.description.trim()) errs.description = "Description is required";
    if (!values.amount || isNaN(Number(values.amount)) || Number(values.amount) <= 0)
      errs.amount = "Amount must be greater than zero";
    if (!values.category) errs.category = "Category is required";
    if (!values.expenseDate) errs.expenseDate = "Date is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Merchant / Store"
          value={values.merchantName}
          onChange={(e) => set("merchantName", e.target.value)}
          placeholder="e.g. Whole Foods"
        />
        <Input
          label="Date"
          type="date"
          value={values.expenseDate}
          onChange={(e) => set("expenseDate", e.target.value)}
          error={errors.expenseDate}
          required
        />
      </div>
      <Input
        label="Description"
        value={values.description}
        onChange={(e) => set("description", e.target.value)}
        placeholder="What was this expense for?"
        error={errors.description}
        required
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Amount ($)"
          type="number"
          value={values.amount}
          onChange={(e) => set("amount", e.target.value)}
          step="0.01"
          min="0.01"
          placeholder="0.00"
          error={errors.amount}
          required
        />
        <Select
          label="Category"
          value={values.category}
          onChange={(e) => set("category", e.target.value)}
          error={errors.category}
          required
        >
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </Select>
      </div>
      <Textarea
        label="Notes"
        value={values.notes}
        onChange={(e) => set("notes", e.target.value)}
        rows={3}
        placeholder="Optional notes…"
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function expenseToFormValues(e: Expense): ExpenseFormValues {
  return {
    merchantName: e.merchantName ?? "",
    description: e.description,
    amount: String(e.amount),
    category: e.category,
    expenseDate: e.expenseDate,
    notes: e.notes ?? "",
  };
}
