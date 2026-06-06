import type { ReactNode } from "react";

type Props = {
  label: string;
  value: string;
  sub?: string;
  icon?: ReactNode;
  iconBg?: string;
};

export function SummaryCard({ label, value, sub, icon, iconBg = "bg-slate-100 text-slate-500" }: Props) {
  return (
    <div className="bg-white rounded-xl ring-1 ring-slate-200/80 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
        {icon && (
          <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0`}>
            {icon}
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-slate-900 tracking-tight leading-none">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-1.5">{sub}</p>}
    </div>
  );
}
