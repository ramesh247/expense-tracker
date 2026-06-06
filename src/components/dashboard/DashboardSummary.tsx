import type { ExpenseSummary } from "@/domain/models";
import { formatCurrency } from "@/lib/utils/formatters";
import { SummaryCard } from "./SummaryCard";
import { CategoryBreakdown } from "./CategoryBreakdown";

type Props = { summary: ExpenseSummary };

const IconTotal = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="1" x2="12" y2="23" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

const IconTransactions = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const IconHighest = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const IconCategory = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </svg>
);

export function DashboardSummary({ summary }: Props) {
  const topCategory = Object.entries(summary.byCategory).sort(
    ([, a], [, b]) => b - a
  )[0];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          label="Total Expenses"
          value={formatCurrency(summary.totalAmount)}
          sub="selected period"
          icon={<IconTotal />}
          iconBg="bg-indigo-50 text-indigo-600"
        />
        <SummaryCard
          label="Transactions"
          value={summary.transactionCount.toString()}
          sub="expenses recorded"
          icon={<IconTransactions />}
          iconBg="bg-emerald-50 text-emerald-600"
        />
        <SummaryCard
          label="Highest Expense"
          value={
            summary.highestExpense
              ? formatCurrency(summary.highestExpense.amount)
              : "—"
          }
          sub={summary.highestExpense?.merchantName ?? summary.highestExpense?.description ?? ""}
          icon={<IconHighest />}
          iconBg="bg-amber-50 text-amber-600"
        />
        <SummaryCard
          label="Top Category"
          value={topCategory ? topCategory[0] : "—"}
          sub={topCategory ? formatCurrency(topCategory[1]) : ""}
          icon={<IconCategory />}
          iconBg="bg-violet-50 text-violet-600"
        />
      </div>
      {Object.keys(summary.byCategory).length > 0 && (
        <CategoryBreakdown byCategory={summary.byCategory} total={summary.totalAmount} />
      )}
    </div>
  );
}
