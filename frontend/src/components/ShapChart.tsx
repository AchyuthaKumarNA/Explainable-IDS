import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

import { BrainCircuit } from "lucide-react";

import type { ShapContribution } from "../types/analysis";

interface Props {
  contributions: ShapContribution[];
  baseValue: number;
  modelOutput: number;
  predictedLabel: string;
}

export default function ShapChart({
  contributions,
  baseValue,
  modelOutput,
  predictedLabel,
}: Props) {

  const chartData = contributions.map((item) => ({
    feature: item.Feature,
    shap: item["SHAP Value"],
    value: item["Feature Value"],
  }));

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">

      <div className="flex items-center gap-3">

        <BrainCircuit size={26} className="text-purple-400" />

        <div>
          <h2 className="text-xl font-semibold text-white">
            SHAP Feature Contributions
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Top features influencing the prediction: {predictedLabel}
          </p>
        </div>

      </div>

      <div className="flex flex-wrap gap-5 text-sm">

        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-green-500" />
          <span className="text-slate-400">
            Supports prediction
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span className="text-slate-400">
            Opposes prediction
          </span>
        </div>

      </div>

      <ResponsiveContainer width="100%" height={420}>

        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ left: 20, right: 25 }}
        >

          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#334155"
            horizontal={false}
          />

          <XAxis
            type="number"
            stroke="#94a3b8"
            fontSize={12}
          />

          <YAxis
            dataKey="feature"
            type="category"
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
            labelStyle={{ color: "#ffffff" }}
            itemStyle={{ color: "#e2e8f0" }}
            cursor={{ fill: "#ffffff08" }}
          />

          <ReferenceLine x={0} stroke="#94a3b8" />

          <Bar
            dataKey="shap"
            name="SHAP Value"
            radius={3}
          >
            {chartData.map((item, index) => (
              <Cell
                key={index}
                fill={item.shap >= 0 ? "#22c55e" : "#ef4444"}
              />
            ))}
          </Bar>

        </BarChart>

      </ResponsiveContainer>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {[
          ["Base Value", baseValue],
          ["Model Output", modelOutput],
          ["Total Contribution", modelOutput - baseValue],
        ].map(([label, value]) => (

          <div
            key={label}
            className="bg-slate-950 rounded-lg p-4 border border-slate-800"
          >
            <p className="text-sm text-slate-400">
              {label}
            </p>

            <p className="text-xl font-semibold text-purple-400 mt-2">
              {Number(value).toFixed(4)}
            </p>
          </div>

        ))}

      </div>

      <div className="overflow-x-auto">

        <table className="w-full text-sm text-left">

          <thead className="bg-slate-800 text-slate-400">
            <tr>
              <th className="p-3">Feature</th>
              <th className="p-3">Feature Value</th>
              <th className="p-3">SHAP Value</th>
              <th className="p-3">Impact</th>
            </tr>
          </thead>

          <tbody>

            {contributions.map((item) => (

              <tr
                key={item.Feature}
                className="border-b border-slate-800 hover:bg-slate-800/40"
              >

                <td className="p-3 text-slate-200">
                  {item.Feature}
                </td>

                <td className="p-3 text-slate-400">
                  {item["Feature Value"].toPrecision(6)}
                </td>

                <td className={`p-3 font-medium ${
                  item["SHAP Value"] >= 0
                    ? "text-green-400"
                    : "text-red-400"
                }`}>
                  {item["SHAP Value"].toFixed(4)}
                </td>

                <td className="p-3 text-slate-400">
                  {item.Impact}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      <div className="bg-purple-500/5 border border-purple-500/20 rounded-lg p-4 text-sm text-slate-400">

        SHAP values explain how individual features contribute
        to the raw model score for the predicted class.
        Positive values support the prediction, while negative
        values oppose it. They are not probabilities or percentages.

        The chart displays only the top features, while the total
        contribution includes all model features.

      </div>

    </div>
  );
}