"use client";
import { Modal } from "@/components/ui";
import { ExpenseForm, type ExpenseFormValues } from "./ExpenseForm";

type Props = {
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

export function AddExpenseModal({ onClose, onSubmit }: Props) {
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
    <Modal title="Add Expense" onClose={onClose}>
      <ExpenseForm onSubmit={handleSubmit} onCancel={onClose} submitLabel="Add Expense" />
    </Modal>
  );
}
