import { useState } from "react";

import {
  BrainCircuit,
  LoaderCircle,
  Database,
  Layers,
  Clock,
  TriangleAlert,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import api from "../services/api";
import StatCard from "./StatCard";

import type {
  GlobalExplanation,
} from "../types/explainability";


export default function GlobalShap() {

  const [sampleSize, setSampleSize] = useState(500);
  const [topN, setTopN] = useState(15);

  const [result, setResult] =
    useState<GlobalExplanation | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  const calculateImportance = async () => {

    setLoading(true);
    setError("");
    setResult(null);

    try {

      const response = await api.get<GlobalExplanation>(
        "/api/explain/global",
        {
          params: {
            sample_size: sampleSize,
          },
          timeout: 180000,
        }
      );

      setResult(response.data);

    } catch {

      setError(
        "Unable to calculate global SHAP values. " +
        "Check the backend connection."
      );

    } finally {

      setLoading(false);

    }
  };


  const chartData =
    result?.feature_importance.slice(0, topN) ?? [];


  return (
    <div className="space-y-6">

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-4">

          <BrainCircuit
            size={28}
            className="text-purple-400"
          />

          <h2 className="text-xl font-semibold text-white">
            Global Feature Importance
          </h2>

        </div>

        <p className="text-slate-400 mb-6">
          Understand which network traffic features have
          the greatest overall influence on model predictions.
        </p>

        <label className="block text-sm text-slate-400 mb-2">
          Number of Sample Records
        </label>

        <select
          value={sampleSize}
          disabled={loading}
          onChange={(e) => setSampleSize(Number(e.target.value))}
          className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white"
        >
          <option value={100}>100 records</option>
          <option value={250}>250 records</option>
          <option value={500}>500 records</option>
          <option value={1000}>1000 records</option>
        </select>

        <button
          onClick={calculateImportance}
          disabled={loading}
          className="mt-5 flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded-lg px-6 py-3 text-white"
        >

          {loading ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <BrainCircuit size={20} />
          )}

          {loading
            ? "Calculating SHAP Values..."
            : "Calculate Global Importance"}

        </button>

      </div>


      {error && (

        <div className="flex gap-3 bg-red-500/10 text-red-400 rounded-lg p-4">

          <TriangleAlert size={22} />

          {error}

        </div>

      )}


      {loading && (

        <div className="bg-slate-900 rounded-xl p-10 text-center">

          <LoaderCircle
            size={40}
            className="animate-spin text-purple-400 mx-auto mb-4"
          />

          <p className="text-slate-300">
            Calculating feature contributions across
            the selected traffic records.
          </p>

        </div>

      )}


      {result && (

        <>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

            <StatCard
              title="Sample Records"
              value={result.sample_size}
              description="Records used for explanation"
              icon={Database}
            />

            <StatCard
              title="Total Features"
              value={result.total_features}
              description="Model input features"
              icon={Layers}
              color="text-purple-400"
            />

            <StatCard
              title="Most Influential Feature"
              value={result.feature_importance[0]?.feature ?? "N/A"}
              description="Highest mean absolute SHAP"
              icon={ChartNoAxesCombined}
              color="text-cyan-400"
            />

            <StatCard
              title="Computation Time"
              value={`${result.execution_time_seconds.toFixed(3)} s`}
              description="Original computation time"
              icon={Clock}
              color="text-green-400"
            />

          </div>


          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

              <div>

                <h2 className="text-xl font-semibold text-white">
                  SHAP Feature Importance Ranking
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  Mean absolute SHAP values
                </p>

              </div>

              <select
                value={topN}
                onChange={(e) => setTopN(Number(e.target.value))}
                className="bg-slate-950 border border-slate-700 rounded-lg p-2 text-white"
              >
                <option value={10}>Top 10</option>
                <option value={15}>Top 15</option>
                <option value={20}>Top 20</option>
                <option value={69}>All 69 Features</option>
              </select>

            </div>

            <ResponsiveContainer
              width="100%"
              height={Math.max(350, chartData.length * 32)}
            >

              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ left: 15, right: 30 }}
              >

                <CartesianGrid
                  stroke="#334155"
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis
                  type="number"
                  stroke="#94a3b8"
                />

                <YAxis
                  type="category"
                  dataKey="feature"
                  width={190}
                  stroke="#94a3b8"
                  fontSize={11}
                  interval={0}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                  }}
                  itemStyle={{ color: "#e2e8f0" }}
                  labelStyle={{ color: "#ffffff" }}
                />

                <Bar
                  dataKey="mean_abs_shap"
                  name="Mean Absolute SHAP"
                  fill="#8b5cf6"
                  radius={[0, 5, 5, 0]}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>


          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <h2 className="text-xl font-semibold text-white mb-5">
              Feature Importance Table
            </h2>

            <div className="overflow-x-auto">

              <table className="w-full text-sm text-left">

                <thead className="bg-slate-800 text-slate-400">

                  <tr>
                    <th className="p-3">Rank</th>
                    <th className="p-3">Feature</th>
                    <th className="p-3">Mean Absolute SHAP</th>
                    <th className="p-3">Relative Importance</th>
                  </tr>

                </thead>

                <tbody>

                  {chartData.map((item) => (

                    <tr
                      key={item.feature}
                      className="border-b border-slate-800"
                    >

                      <td className="p-3 text-slate-400">
                        {item.rank}
                      </td>

                      <td className="p-3 text-slate-200">
                        {item.feature}
                      </td>

                      <td className="p-3 text-purple-400">
                        {item.mean_abs_shap.toFixed(6)}
                      </td>

                      <td className="p-3">

                        <div className="flex items-center gap-3">

                          <div className="w-32 h-2 bg-slate-800 rounded-full overflow-hidden">

                            <div
                              className="h-full bg-purple-500 rounded-full"
                              style={{
                                width: `${item.relative_importance}%`,
                              }}
                            />

                          </div>

                          <span className="text-slate-300">
                            {item.relative_importance.toFixed(2)}%
                          </span>

                        </div>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          </div>


          <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-5">

            <h3 className="font-semibold text-blue-400 mb-3">
              Interpretation
            </h3>

            <p className="text-sm text-slate-400 leading-relaxed">

              Higher mean absolute SHAP values indicate
              greater average influence on model outputs.
              Relative importance represents each feature's
              share of the total absolute importance.

              These values do not indicate causality,
              attack probability or classification accuracy.

              Rankings may vary depending on the selected
              sample and class distribution.

            </p>

          </div>

        </>

      )}

    </div>
  );
}