import {
  ShieldCheck,
  ShieldAlert,
  Target,
  Clock,
  TriangleAlert,
} from "lucide-react";

import StatCard from "./StatCard";
import type { AnalysisResult } from "../types/analysis";

interface Props {
  result: AnalysisResult;
}

export default function PredictionResult({ result }: Props) {

  const prediction = result.prediction;
  const isAttack = prediction.status === "Attack";

  return (
    <div className="space-y-5">

      <div
        className={`border rounded-xl p-6 ${
          isAttack
            ? "bg-red-500/5 border-red-500/30"
            : "bg-green-500/5 border-green-500/30"
        }`}
      >

        <div className="flex items-center gap-4">

          {isAttack ? (
            <ShieldAlert size={42} className="text-red-400" />
          ) : (
            <ShieldCheck size={42} className="text-green-400" />
          )}

          <div>
            <p className="text-sm text-slate-400">
              Classification Result
            </p>

            <h2 className={`text-3xl font-bold ${
              isAttack ? "text-red-400" : "text-green-400"
            }`}>
              {isAttack ? prediction.attack_type : "Normal Traffic"}
            </h2>
          </div>

        </div>

        <div className="mt-6">

          <div className="flex justify-between mb-2">
            <span className="text-slate-400">
              Model Confidence
            </span>

            <span className="font-semibold text-white">
              {prediction.confidence.toFixed(2)}%
            </span>
          </div>

          <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                prediction.low_confidence
                  ? "bg-amber-400"
                  : isAttack
                  ? "bg-red-500"
                  : "bg-green-500"
              }`}
              style={{ width: `${prediction.confidence}%` }}
            />
          </div>

        </div>

        {prediction.low_confidence && (
          <div className="flex gap-3 mt-5 p-4 rounded-lg bg-amber-500/10 text-amber-400">

            <TriangleAlert size={22} className="shrink-0" />

            <p className="text-sm">
              Low-confidence prediction. Manual investigation
              is recommended before taking security actions.
            </p>

          </div>
        )}

      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          title="Actual Label"
          value={result.actual_label}
          description="Dataset ground truth"
          icon={Target}
          color="text-blue-400"
        />

        <StatCard
          title="Prediction Correctness"
          value={result.correct_prediction ? "Correct" : "Incorrect"}
          description="Compared with actual label"
          icon={result.correct_prediction ? ShieldCheck : ShieldAlert}
          color={
            result.correct_prediction
              ? "text-green-400"
              : "text-red-400"
          }
        />

        <StatCard
          title="Prediction + SHAP"
          value={`${result.performance.prediction_and_shap_seconds.toFixed(3)} s`}
          description="Model and explanation time"
          icon={Clock}
          color="text-cyan-400"
        />

        <StatCard
          title="Traffic Status"
          value={prediction.status}
          description="Binary classification"
          icon={isAttack ? ShieldAlert : ShieldCheck}
          color={isAttack ? "text-red-400" : "text-green-400"}
        />

      </div>

      <p className="text-xs text-slate-500">
        Model confidence is not a guarantee of correctness.
        Ground truth is available because this record belongs
        to the labelled test dataset.
      </p>

    </div>
  );
}