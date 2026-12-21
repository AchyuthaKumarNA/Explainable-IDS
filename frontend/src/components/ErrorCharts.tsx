import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import {
  getConfusedPairs,
  getConfidenceDistribution,
} from "../utils/errorAnalysis";

import type {
  AnalyzedError,
} from "../types/errors";


interface Props {
  records: AnalyzedError[];
}


const tooltipStyle = {
  backgroundColor: "#1e293b",
  border: "1px solid #334155",
  borderRadius: "8px",
};


export default function ErrorCharts({
  records,
}: Props) {

  const errorDistribution = [

    {
      name: "False Positive",
      value: records.filter(
        (r) => r.error_type === "False Positive"
      ).length,
      color: "#f59e0b",
    },

    {
      name: "False Negative",
      value: records.filter(
        (r) => r.error_type === "False Negative"
      ).length,
      color: "#ef4444",
    },

    {
      name: "Attack Subtype Error",
      value: records.filter(
        (r) => r.error_type === "Attack Subtype Error"
      ).length,
      color: "#8b5cf6",
    },

  ];


  const confidenceDistribution =
    getConfidenceDistribution(records);


  const confusedPairs = getConfusedPairs(records)
    .slice(0, 10)
    .map((item) => ({

      pair:
        item.actual.replace("Web Attack ", "Web ") +
        " → " +
        item.predicted.replace("Web Attack ", "Web "),

      count: item.count,

    }));


  return (
    <div className="space-y-6">

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Error distribution */}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

          <h2 className="text-xl font-semibold text-white">
            Error Type Distribution
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            Categorization of incorrect predictions
          </p>

          <ResponsiveContainer width="100%" height={320}>

            <PieChart>

              <Pie
                data={errorDistribution}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={3}
                label
              >

                {errorDistribution.map((item) => (

                  <Cell
                    key={item.name}
                    fill={item.color}
                  />

                ))}

              </Pie>

              <Tooltip
                contentStyle={tooltipStyle}
                itemStyle={{ color: "#ffffff" }}
              />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </div>


        {/* Confidence distribution */}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

          <h2 className="text-xl font-semibold text-white">
            Error Confidence Distribution
          </h2>

          <p className="text-sm text-slate-400 mt-2">
            Confidence scores of incorrect predictions
          </p>

          <ResponsiveContainer width="100%" height={320}>

            <BarChart data={confidenceDistribution}>

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="range"
                stroke="#94a3b8"
                fontSize={11}
              />

              <YAxis
                stroke="#94a3b8"
                allowDecimals={false}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#ffffff" }}
                itemStyle={{ color: "#ffffff" }}
              />

              <Bar
                dataKey="count"
                name="Incorrect Predictions"
                radius={[5, 5, 0, 0]}
              >

                {confidenceDistribution.map((item, i) => (

                  <Cell
                    key={item.range}
                    fill={
                      i >= 4
                        ? "#ef4444"
                        : "#f59e0b"
                    }
                  />

                ))}

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>

      </div>


      {/* Most frequently confused classes */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white">
          Most Frequently Confused Classes
        </h2>

        <p className="text-sm text-slate-400 mt-2 mb-5">
          Top 10 actual-to-predicted class combinations
        </p>

        <ResponsiveContainer width="100%" height={420}>

          <BarChart
            data={confusedPairs}
            layout="vertical"
            margin={{ right: 30 }}
          >

            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 3"
              horizontal={false}
            />

            <XAxis
              type="number"
              stroke="#94a3b8"
              allowDecimals={false}
            />

            <YAxis
              type="category"
              dataKey="pair"
              width={240}
              stroke="#94a3b8"
              fontSize={11}
              interval={0}
            />

            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={{ color: "#ffffff" }}
              itemStyle={{ color: "#ffffff" }}
            />

            <Bar
              dataKey="count"
              name="Misclassified Records"
              fill="#8b5cf6"
              radius={[0, 5, 5, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>

    </div>
  );
}