"use client";
import type { Expense } from "@/domain/models";
import { Modal } from "@/components/ui";
import { ExpenseForm, expenseToFormValues, type ExpenseFormValues } from "./ExpenseForm";

type Props = {
  expense: Expense;
  onClose: () => void;
  onSubmit: (data: {
    merchantName: string | null;
    description: string;
    amount: number;
    category: string;
    expenseDate: string;
    notes: string | null;
  }) => Promise<void>;
};

export function EditExpenseModal({ expense, onClose, onSubmit }: Props) {
  const handleSubmit = async (values: ExpenseFormValues) => {
    await onSubmit({
      merchantName: values.merchantName.trim() || null,
      description: values.description.trim(),
      amount: Number(values.amount),
      category: values.category,
      expenseDate: values.expenseDate,
      notes: values.notes.trim() || null,
    });
  };

  return (
    <Modal title="Edit Expense" onClose={onClose}>
      <ExpenseForm
        initialValues={expenseToFormValues(expense)}
        onSubmit={handleSubmit}
        onCancel={onClose}
        submitLabel="Save Changes"
      />
    </Modal>
  );
}
