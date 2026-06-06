import type { ExpenseCategory } from "@/domain/models";

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Groceries",
  "Dining",
  "Transportation",
  "Housing",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Healthcare",
  "Education",
  "Travel",
  "Personal Care",
  "Other",
];

export const CATEGORY_COLORS: Record<string, string> = {
  Groceries: "bg-green-100 text-green-800",
  Dining: "bg-orange-100 text-orange-800",
  Transportation: "bg-blue-100 text-blue-800",
  Housing: "bg-purple-100 text-purple-800",
  Utilities: "bg-yellow-100 text-yellow-800",
  Shopping: "bg-pink-100 text-pink-800",
  Entertainment: "bg-indigo-100 text-indigo-800",
  Healthcare: "bg-red-100 text-red-800",
  Education: "bg-cyan-100 text-cyan-800",
  Travel: "bg-teal-100 text-teal-800",
  "Personal Care": "bg-rose-100 text-rose-800",
  Other: "bg-gray-100 text-gray-800",
};
