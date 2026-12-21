import { useState } from "react";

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

import type {
  ClassificationReport,
} from "../types/evaluation";

interface Props {
  data: ClassificationReport;
}

export default function ClassPerformance({ data }: Props) {

  const [sortBy, setSortBy] = useState("class");

  const rows = [...data.class_metrics].sort((a, b) => {

    switch (sortBy) {

      case "lowest-f1":
        return a.f1_score - b.f1_score;

      case "highest-f1":
        return b.f1_score - a.f1_score;

      case "support":
        return b.support - a.support;

      default:
        return a.class.localeCompare(b.class);
    }
  });

  const metricColor = (value: number) => {

    if (value >= 95) return "text-green-400";

    if (value >= 80) return "text-yellow-400";

    return "text-red-400";
  };

  return (
    <div className="space-y-6">

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white">
          Per-Class Performance
        </h2>

        <p className="text-sm text-slate-400 mt-2 mb-6">
          Precision, recall and F1-score for each traffic category
        </p>

        <ResponsiveContainer width="100%" height={650}>

          <BarChart
            data={rows}
            layout="vertical"
            margin={{ left: 10, right: 25 }}
          >

            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 3"
              horizontal={false}
            />

            <XAxis
              type="number"
              domain={[0, 100]}
              stroke="#94a3b8"
              tickFormatter={(value) => `${value}%`}
            />

            <YAxis
              type="category"
              dataKey="class"
              width={180}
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
            />

            <Legend />

            <Bar
              dataKey="precision"
              name="Precision (%)"
              fill="#3b82f6"
            />

            <Bar
              dataKey="recall"
              name="Recall (%)"
              fill="#22c55e"
            />

            <Bar
              dataKey="f1_score"
              name="F1-score (%)"
              fill="#8b5cf6"
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-5">

          <h2 className="text-xl font-semibold text-white">
            Classification Report
          </h2>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg p-3 text-white text-sm"
          >

            <option value="class">Sort by Class</option>
            <option value="lowest-f1">Lowest F1-score</option>
            <option value="highest-f1">Highest F1-score</option>
            <option value="support">Highest Support</option>

          </select>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-800 text-slate-400">

              <tr>
                <th className="p-3">Class</th>
                <th className="p-3">Precision</th>
                <th className="p-3">Recall</th>
                <th className="p-3">F1-score</th>
                <th className="p-3">Support</th>
              </tr>

            </thead>

            <tbody>

              {rows.map((item) => (

                <tr
                  key={item.class}
                  className="border-b border-slate-800 hover:bg-slate-800/40"
                >

                  <td className="p-3 text-white">
                    {item.class}
                  </td>

                  <td className={`p-3 ${metricColor(item.precision)}`}>
                    {item.precision.toFixed(2)}%
                  </td>

                  <td className={`p-3 ${metricColor(item.recall)}`}>
                    {item.recall.toFixed(2)}%
                  </td>

                  <td className={`p-3 ${metricColor(item.f1_score)}`}>
                    {item.f1_score.toFixed(2)}%
                  </td>

                  <td className="p-3 text-slate-400">
                    {item.support.toLocaleString()}

                    {item.support < 10 && (

                      <span className="ml-2 text-xs text-amber-400">
                        Rare class
                      </span>

                    )}
                  </td>

                </tr>

              ))}

            </tbody>

            <tfoot className="bg-slate-800 font-semibold">

              <tr>

                <td className="p-3 text-white">
                  Macro Average
                </td>

                <td className="p-3 text-blue-400">
                  {data.macro_average.precision.toFixed(2)}%
                </td>

                <td className="p-3 text-green-400">
                  {data.macro_average.recall.toFixed(2)}%
                </td>

                <td className="p-3 text-purple-400">
                  {data.macro_average.f1_score.toFixed(2)}%
                </td>

                <td className="p-3 text-white">
                  {data.total_records.toLocaleString()}
                </td>

              </tr>

            </tfoot>

          </table>

        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-4 mt-5">

          <p className="text-sm text-amber-400 font-medium">
            Rare Class Evaluation
          </p>

          <p className="text-sm text-slate-400 mt-2">
            Classes with very few test samples may achieve
            high scores without providing reliable evidence
            of generalization. Support must be considered
            alongside precision, recall and F1-score.
          </p>

        </div>

      </div>

    </div>
  );
}