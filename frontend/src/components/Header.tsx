import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ShieldCheck, Wifi, WifiOff } from "lucide-react";
import api from "../services/api";

const pageTitles: Record<string, string> = {
  "/": "Security Dashboard",
  "/analysis": "Traffic Analysis",
  "/batch": "Batch Detection",
  "/explainability": "Explainable AI",
  "/reports": "AI Security Reports",
  "/evaluation": "Model Evaluation",
  "/errors": "Error Analysis",
  "/simulation": "Traffic Simulation",
};

export default function Header() {
  const location = useLocation();

  const [connected, setConnected] =
    useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    const checkHealth = async () => {
      try {
        await api.get("/api/health", {
          timeout: 5000,
        });

        if (active) setConnected(true);

      } catch {
        if (active) setConnected(false);
      }
    };

    checkHealth();

    const interval = setInterval(checkHealth, 10000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="h-20 bg-slate-900 border-b border-slate-800 px-8 flex items-center justify-between">

      <div>
        <h2 className="text-xl font-bold text-white">
          {pageTitles[location.pathname] || "Explainable IDS"}
        </h2>

        <p className="text-sm text-slate-400 mt-1">
          AI-Powered Network Intrusion Detection
        </p>
      </div>

      <div className="flex items-center gap-5">

        <div className="flex items-center gap-2 text-sm text-slate-400">
          <ShieldCheck size={18} className="text-blue-400" />
          XGBoost
        </div>

        <div
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm ${
            connected === null
              ? "bg-yellow-500/10 text-yellow-400"
              : connected
              ? "bg-green-500/10 text-green-400"
              : "bg-red-500/10 text-red-400"
          }`}
        >
          {connected === null ? (
            "Connecting..."
          ) : connected ? (
            <>
              <Wifi size={17} />
              Backend Online
            </>
          ) : (
            <>
              <WifiOff size={17} />
              Backend Offline
            </>
          )}
        </div>

      </div>
    </header>
  );
}