import { CATEGORY_COLORS } from "@/lib/constants/categories";

type Props = { category: string; className?: string };

export function Badge({ category, className = "" }: Props) {
  const colors = CATEGORY_COLORS[category] ?? "bg-slate-100 text-slate-600";
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${colors} ${className}`}>
      {category}
    </span>
  );
}
