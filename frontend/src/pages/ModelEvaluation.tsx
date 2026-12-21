import { useEffect, useState } from "react";

import {
  Target,
  ShieldCheck,
  ShieldAlert,
  Database,
  LoaderCircle,
  TriangleAlert,
  RefreshCw,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import api from "../services/api";

import StatCard from "../components/StatCard";
import ConfusionMatrix from "../components/ConfusionMatrix";
import BinaryMatrix from "../components/BinaryMatrix";
import ClassPerformance from "../components/ClassPerformance";

import type {
  ModelMetrics,
} from "../types/dashboard";

import type {
  ConfusionMatrixData,
  BinaryConfusionMatrix,
  ClassificationReport,
} from "../types/evaluation";


interface EvaluationData {
  metrics: ModelMetrics;
  multiclass: ConfusionMatrixData;
  binary: BinaryConfusionMatrix;
  report: ClassificationReport;
}


export default function ModelEvaluation() {

  const [data, setData] =
    useState<EvaluationData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  const [requestVersion, setRequestVersion] = useState(0);

  const loadEvaluation = () => {
    setLoading(true);
    setError("");
    setRequestVersion((version) => version + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {

        const [
          metrics,
          multiclass,
          binary,
          report,
        ] = await Promise.all([

          api.get<ModelMetrics>("/api/metrics", { signal: controller.signal }),

          api.get<ConfusionMatrixData>(
            "/api/metrics/confusion-matrix", { signal: controller.signal }
          ),

          api.get<BinaryConfusionMatrix>(
            "/api/metrics/binary-confusion-matrix", { signal: controller.signal }
          ),

          api.get<ClassificationReport>(
            "/api/metrics/classification-report", { signal: controller.signal }
          ),

        ]);

        if (controller.signal.aborted) return;
        setData({
          metrics: metrics.data,
          multiclass: multiclass.data,
          binary: binary.data,
          report: report.data,
        });

      } catch {
        if (controller.signal.aborted) return;

        setError(
          "Unable to retrieve model evaluation results. " +
          "Check the backend connection and result files."
        );

      } finally {

        if (!controller.signal.aborted) setLoading(false);

      }
    };

    void fetchData();

    return () => controller.abort();
  }, [requestVersion]);


  if (loading) {

    return (

      <div className="flex flex-col items-center justify-center py-24">

        <LoaderCircle
          size={45}
          className="animate-spin text-blue-400"
        />

        <p className="text-slate-400 mt-5">
          Loading model evaluation results...
        </p>

      </div>

    );
  }


  if (error || !data) {

    return (

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">

        <TriangleAlert
          size={35}
          className="text-red-400 mb-4"
        />

        <p className="text-red-400">
          {error || "Evaluation results unavailable."}
        </p>

        <button
          onClick={loadEvaluation}
          className="mt-5 flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-lg"
        >

          <RefreshCw size={18} />

          Retry

        </button>

      </div>

    );
  }


  const rf = data.metrics.multiclass_metrics.find(
    (item) => item.Model === "Random Forest"
  );

  const xgb = data.metrics.multiclass_metrics.find(
    (item) => item.Model === "XGBoost"
  );

  const comparison = rf && xgb
    ? [

        {
          metric: "Accuracy",
          rf: rf["Accuracy (%)"],
          xgb: xgb["Accuracy (%)"],
        },

        {
          metric: "Balanced Accuracy",
          rf: rf["Balanced Accuracy (%)"],
          xgb: xgb["Balanced Accuracy (%)"],
        },

        {
          metric: "Precision",
          rf: rf["Precision (%)"],
          xgb: xgb["Precision (%)"],
        },

        {
          metric: "Recall",
          rf: rf["Recall (%)"],
          xgb: xgb["Recall (%)"],
        },

        {
          metric: "F1-score",
          rf: rf["F1-score (%)"],
          xgb: xgb["F1-score (%)"],
        },

      ]
    : [];


  return (
    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold text-white">
            Model Evaluation
          </h1>

          <p className="text-slate-400 mt-2">
            Performance analysis of Random Forest and XGBoost
            on the held-out CIC-IDS2017 test dataset.
          </p>

        </div>

        <button
          onClick={loadEvaluation}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-3 rounded-lg"
        >

          <RefreshCw size={18} />

          Refresh Results

        </button>

      </div>


      {/* Evaluation statistics */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">

        <StatCard
          title="Test Records"
          value={data.report.total_records.toLocaleString()}
          description="Held-out test dataset"
          icon={Database}
        />

        <StatCard
          title="Multiclass Accuracy"
          value={`${data.report.accuracy.toFixed(2)}%`}
          description="XGBoost classification accuracy"
          icon={Target}
          color="text-green-400"
        />

        <StatCard
          title="Macro F1-score"
          value={`${data.report.macro_average.f1_score.toFixed(2)}%`}
          description="Equal weighting across classes"
          icon={ChartNoAxesCombined}
          color="text-purple-400"
        />

        <StatCard
          title="Attack Detection Rate"
          value={`${data.binary.attack_detection_rate.toFixed(2)}%`}
          description="Actual attacks detected"
          icon={ShieldCheck}
          color="text-green-400"
        />

        <StatCard
          title="False Positive Rate"
          value={`${data.binary.false_positive_rate.toFixed(2)}%`}
          description="Normal traffic incorrectly flagged"
          icon={ShieldAlert}
          color="text-amber-400"
        />

        <StatCard
          title="Missed Attacks"
          value={data.binary.false_negatives}
          description="Attacks classified as normal"
          icon={TriangleAlert}
          color="text-red-400"
        />

      </div>


      {/* Model comparison chart */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white">
          Random Forest vs XGBoost
        </h2>

        <p className="text-sm text-slate-400 mt-2 mb-6">
          Comparison of multiclass classification performance
        </p>

        {comparison.length > 0 ? (

          <ResponsiveContainer width="100%" height={350}>

            <BarChart data={comparison}>

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="metric"
                stroke="#94a3b8"
                fontSize={11}
              />

              <YAxis
                domain={[0, 100]}
                stroke="#94a3b8"
                tickFormatter={(value) => `${value}%`}
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#1e293b",
                  border: "1px solid #334155",
                  borderRadius: "8px",
                }}
                labelStyle={{ color: "#ffffff" }}
                itemStyle={{ color: "#e2e8f0" }}
              />

              <Legend />

              <Bar
                dataKey="rf"
                name="Random Forest"
                fill="#3b82f6"
                radius={[5, 5, 0, 0]}
              />

              <Bar
                dataKey="xgb"
                name="XGBoost"
                fill="#22c55e"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        ) : (

          <p className="text-slate-400">
            Model comparison results are unavailable.
          </p>

        )}

      </div>


      {/* Multiclass metrics table */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white mb-5">
          Multiclass Evaluation Metrics
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-800 text-slate-400">

              <tr>
                <th className="p-3">Model</th>
                <th className="p-3">Accuracy</th>
                <th className="p-3">Balanced Accuracy</th>
                <th className="p-3">Precision</th>
                <th className="p-3">Recall</th>
                <th className="p-3">F1-score</th>
              </tr>

            </thead>

            <tbody>

              {data.metrics.multiclass_metrics.map((item) => (

                <tr
                  key={item.Model}
                  className="border-b border-slate-800"
                >

                  <td className={`p-3 font-semibold ${
                    item.Model === "XGBoost"
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}>
                    {item.Model}
                  </td>

                  <td className="p-3 text-white">
                    {item["Accuracy (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-white">
                    {item["Balanced Accuracy (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-white">
                    {item["Precision (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-white">
                    {item["Recall (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-white">
                    {item["F1-score (%)"].toFixed(2)}%
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>


      {/* Binary metrics table */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white mb-5">
          Binary Evaluation Metrics
        </h2>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-800 text-slate-400">

              <tr>
                <th className="p-3">Model</th>
                <th className="p-3">Accuracy</th>
                <th className="p-3">Precision</th>
                <th className="p-3">Recall</th>
                <th className="p-3">F1-score</th>
                <th className="p-3">FPR</th>
                <th className="p-3">Missed Attacks</th>
                <th className="p-3">False Alarms</th>
              </tr>

            </thead>

            <tbody>

              {data.metrics.binary_metrics.map((item) => (

                <tr
                  key={item.Model}
                  className="border-b border-slate-800"
                >

                  <td className={`p-3 font-semibold ${
                    item.Model === "XGBoost"
                      ? "text-green-400"
                      : "text-blue-400"
                  }`}>
                    {item.Model}
                  </td>

                  <td className="p-3 text-white">
                    {item["Accuracy (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-white">
                    {item["Precision (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-white">
                    {item["Recall (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-white">
                    {item["F1-score (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-amber-400">
                    {item["False Positive Rate (%)"].toFixed(2)}%
                  </td>

                  <td className="p-3 text-red-400">
                    {item["Missed Attacks"]}
                  </td>

                  <td className="p-3 text-red-400">
                    {item["False Alarms"]}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>


      {/* Confusion matrices */}

      <BinaryMatrix data={data.binary} />

      <ConfusionMatrix data={data.multiclass} />


      {/* Per-class metrics */}

      <ClassPerformance data={data.report} />


      {/* Interpretation */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white mb-5">
          Evaluation Interpretation
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div className="bg-green-500/5 border border-green-500/20 rounded-lg p-5">

            <h3 className="text-green-400 font-semibold">
              Model Strengths
            </h3>

            <ul className="text-sm text-slate-400 list-disc pl-5 mt-3 space-y-2">

              <li>High overall classification accuracy.</li>

              <li>Strong malicious traffic detection rate.</li>

              <li>Low false positive rate.</li>

              <li>
                Improved macro-level performance compared
                with the Random Forest baseline.
              </li>

            </ul>

          </div>

          <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-5">

            <h3 className="text-amber-400 font-semibold">
              Model Limitations
            </h3>

            <ul className="text-sm text-slate-400 list-disc pl-5 mt-3 space-y-2">

              <li>
                Confusion between similar web attack categories.
              </li>

              <li>
                Limited test samples for rare attack classes.
              </li>

              <li>
                Performance on unseen network environments
                has not been established.
              </li>

              <li>
                Model confidence does not guarantee
                correct classification.
              </li>

            </ul>

          </div>

        </div>

      </div>

    </div>
  );
}