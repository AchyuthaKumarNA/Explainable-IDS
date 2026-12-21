import { Construction } from "lucide-react";

interface ComingSoonProps {
  title: string;
}

export default function ComingSoon({
  title,
}: ComingSoonProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-16 text-center">

      <Construction
        size={55}
        className="text-amber-400 mx-auto mb-5"
      />

      <h1 className="text-2xl font-bold text-white">
        {title}
      </h1>

      <p className="text-slate-400 mt-3">
        This module is currently under development.
      </p>

    </div>
  );
}