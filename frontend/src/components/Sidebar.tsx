import { NavLink } from "react-router-dom";
import {
  Shield,
  LayoutDashboard,
  ScanSearch,
  Upload,
  BrainCircuit,
  FileText,
  ChartNoAxesCombined,
  TriangleAlert,
  Activity,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Traffic Analysis", path: "/analysis", icon: ScanSearch },
  { name: "Batch Detection", path: "/batch", icon: Upload },
  { name: "Explainable AI", path: "/explainability", icon: BrainCircuit },
  { name: "Security Reports", path: "/reports", icon: FileText },
  { name: "Model Evaluation", path: "/evaluation", icon: ChartNoAxesCombined },
  { name: "Error Analysis", path: "/errors", icon: TriangleAlert },
  { name: "Traffic Simulation", path: "/simulation", icon: Activity },
];

export default function Sidebar() {
  return (
    <aside className="w-64 h-screen fixed left-0 top-0 bg-slate-900 border-r border-slate-800 flex flex-col">

      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Shield size={26} className="text-white" />
          </div>

          <div>
            <h1 className="text-lg font-bold text-white">
              Explainable IDS
            </h1>
            <p className="text-xs text-slate-400">
              Network Security
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">

        <p className="text-xs text-slate-500 uppercase tracking-wider px-3 mb-4">
          Workspace
        </p>

        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-blue-600 text-white"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`
            }
          >
            <item.icon size={19} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-5 border-t border-slate-800">
        <p className="text-xs text-slate-500">
          Powered by
        </p>

        <p className="text-sm text-slate-300 mt-1">
          XGBoost · SHAP · Gemini
        </p>

        <p className="text-xs text-slate-600 mt-2">
          Version 1.0.0
        </p>
      </div>

    </aside>
  );
}