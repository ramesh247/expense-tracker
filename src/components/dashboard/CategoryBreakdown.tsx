import { formatCurrency } from "@/lib/utils/formatters";

type Props = { byCategory: Record<string, number>; total: number };

const CATEGORY_BAR_COLORS: Record<string, string> = {
  Groceries: "#16a34a",
  Dining: "#ea580c",
  Transportation: "#2563eb",
  Housing: "#9333ea",
  Utilities: "#ca8a04",
  Shopping: "#db2777",
  Entertainment: "#4f46e5",
  Healthcare: "#dc2626",
  Education: "#0891b2",
  Travel: "#0d9488",
  "Personal Care": "#e11d48",
  Other: "#64748b",
};

export function CategoryBreakdown({ byCategory, total }: Props) {
  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a);

  return (
    <div className="bg-white rounded-xl ring-1 ring-slate-200/80 p-5 shadow-sm">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Spending by Category</h3>
      <div className="space-y-3.5">
        {sorted.map(([cat, amount]) => {
          const pct = total > 0 ? (amount / total) * 100 : 0;
          const color = CATEGORY_BAR_COLORS[cat] ?? "#64748b";
          return (
            <div key={cat}>
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-sm font-medium text-slate-700">{cat}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-500">{formatCurrency(amount)}</span>
                  <span className="text-xs font-semibold text-slate-400 w-8 text-right">{pct.toFixed(0)}%</span>
                </div>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
