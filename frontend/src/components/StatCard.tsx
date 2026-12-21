import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  color?: string;
}

export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color = "text-blue-400",
}: StatCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">

      <div className="flex justify-between items-center">

        <p className="text-sm text-slate-400">
          {title}
        </p>

        <Icon size={23} className={color} />

      </div>

      <h2 className={`text-3xl font-bold mt-4 ${color}`}>
        {value}
      </h2>

      <p className="text-xs text-slate-500 mt-2">
        {description}
      </p>

    </div>
  );
}