import { useState } from "react";

import {
  Globe,
  ScanSearch,
  BrainCircuit,
} from "lucide-react";

import GlobalShap from "../components/GlobalShap";
import LocalShap from "../components/LocalShap";


export default function ExplainableAI() {

  const [activeTab, setActiveTab] =
    useState<"global" | "local">("global");

  return (
    <div className="space-y-6">

      <div>

        <h1 className="text-3xl font-bold text-white flex items-center gap-3">

          <BrainCircuit
            size={32}
            className="text-purple-400"
          />

          Explainable AI

        </h1>

        <p className="text-slate-400 mt-2">
          Understand XGBoost model decisions through
          global and local SHAP explanations.
        </p>

      </div>


      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

        <button
          onClick={() => setActiveTab("global")}
          className={`text-left border rounded-xl p-6 transition-colors ${
            activeTab === "global"
              ? "bg-purple-500/10 border-purple-500"
              : "bg-slate-900 border-slate-800 hover:border-slate-600"
          }`}
        >

          <Globe size={28} className="text-purple-400 mb-3" />

          <h2 className="text-lg font-semibold text-white">
            Global Explainability
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            Analyze overall model behavior and identify
            the most influential features.
          </p>

        </button>


        <button
          onClick={() => setActiveTab("local")}
          className={`text-left border rounded-xl p-6 transition-colors ${
            activeTab === "local"
              ? "bg-purple-500/10 border-purple-500"
              : "bg-slate-900 border-slate-800 hover:border-slate-600"
          }`}
        >

          <ScanSearch size={28} className="text-purple-400 mb-3" />

          <h2 className="text-lg font-semibold text-white">
            Local Explainability
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            Investigate individual predictions using
            signed SHAP values and waterfall charts.
          </p>

        </button>

      </div>


      <div hidden={activeTab !== "global"}>
        <GlobalShap />
      </div>

      <div hidden={activeTab !== "local"}>
        <LocalShap />
      </div>

    </div>
  );
}