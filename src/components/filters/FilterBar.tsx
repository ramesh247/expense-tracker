"use client";
import type { FilterState } from "@/domain/models";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import { formatCurrency } from "@/lib/utils/formatters";

type Props = {
  filters: FilterState;
  onChange: (f: FilterState) => void;
  filteredCount: number;
  filteredTotal: number;
};

const QUICK_FILTERS: { key: FilterState["quickFilter"]; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "all", label: "All Time" },
];

export function FilterBar({ filters, onChange, filteredCount, filteredTotal }: Props) {
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.quickFilter !== "all";

  const clear = () =>
    onChange({ search: "", category: "", dateFrom: "", dateTo: "", quickFilter: "all" });

  return (
    <div className="bg-white rounded-xl ring-1 ring-slate-200/80 shadow-sm">
      <div className="p-4 space-y-3">
        {/* Row 1: search + category */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              placeholder="Search merchant, description, notes, items…"
              value={filters.search}
              onChange={(e) => set({ search: e.target.value })}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder:text-slate-400 hover:border-slate-300 transition-colors"
            />
          </div>
          <select
            value={filters.category}
            onChange={(e) => set({ category: e.target.value })}
            className="sm:w-48 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 hover:border-slate-300 transition-colors text-slate-700 bg-white"
          >
            <option value="">All Categories</option>
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Row 2: quick filters + date range */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1">
            {QUICK_FILTERS.map((qf) => (
              <button
                key={qf.key}
                onClick={() => set({ quickFilter: qf.key, dateFrom: "", dateTo: "" })}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  filters.quickFilter === qf.key && !filters.dateFrom && !filters.dateTo
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {qf.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <input
              type="date"
              value={filters.dateFrom}
              onChange={(e) => set({ dateFrom: e.target.value, quickFilter: "all" })}
              className="px-2 py-1 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            />
            <span className="text-slate-400 text-xs font-medium">to</span>
            <input
              type="date"
              value={filters.dateTo}
              onChange={(e) => set({ dateTo: e.target.value, quickFilter: "all" })}
              className="px-2 py-1 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-700"
            />
          </div>
        </div>
      </div>

      {/* Footer: results + clear */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-slate-50/60 rounded-b-xl">
        <p className="text-xs text-slate-500">
          <span className="font-semibold text-slate-700">{filteredCount}</span> expense{filteredCount !== 1 ? "s" : ""}{" "}
          &middot;{" "}
          <span className="font-semibold text-slate-700">{formatCurrency(filteredTotal)}</span>
        </p>
        {hasActiveFilters && (
          <button
            onClick={clear}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1"
          >
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
