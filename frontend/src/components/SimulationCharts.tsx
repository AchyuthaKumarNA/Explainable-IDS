import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

import type {
  SimulationStats,
  TrafficTrend,
} from "../types/simulation";


interface Props {
  stats: SimulationStats;
  trend: TrafficTrend[];
}


export default function SimulationCharts({
  stats,
  trend,
}: Props) {

  const distribution = Object.entries(
    stats.classDistribution
  )
    .filter(([label]) => label !== "BENIGN")
    .map(([label, count]) => ({
      label,
      count,
    }))
    .sort((a, b) => b.count - a.count);


  const tooltipStyle = {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "8px",
  };


  return (

    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white">
          Cumulative Traffic Trend
        </h2>

        <p className="text-sm text-slate-400 mt-2 mb-5">
          Normal and malicious predictions over time
        </p>

        <ResponsiveContainer width="100%" height={320}>

          <AreaChart data={trend}>

            <CartesianGrid
              stroke="#334155"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="event"
              stroke="#94a3b8"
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

            <Legend />

            <Area
              type="monotone"
              dataKey="normal"
              name="Normal Traffic"
              stroke="#22c55e"
              fill="#22c55e"
              fillOpacity={0.15}
              isAnimationActive={false}
            />

            <Area
              type="monotone"
              dataKey="attacks"
              name="Detected Attacks"
              stroke="#ef4444"
              fill="#ef4444"
              fillOpacity={0.15}
              isAnimationActive={false}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>


      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white">
          Detected Attack Distribution
        </h2>

        <p className="text-sm text-slate-400 mt-2 mb-5">
          Attack categories predicted during simulation
        </p>

        {distribution.length === 0 ? (

          <div className="h-80 flex items-center justify-center text-slate-500">
            No attacks detected yet
          </div>

        ) : (

          <ResponsiveContainer
            width="100%"
            height={Math.max(320, distribution.length * 28)}
          >

            <BarChart
              data={distribution}
              layout="vertical"
            >

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 3"
              />

              <XAxis
                type="number"
                stroke="#94a3b8"
                allowDecimals={false}
              />

              <YAxis
                type="category"
                dataKey="label"
                width={145}
                fontSize={10}
                stroke="#94a3b8"
              />

              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "#ffffff" }}
                itemStyle={{ color: "#ffffff" }}
              />

              <Bar
                dataKey="count"
                name="Detected Attacks"
                fill="#ef4444"
                radius={[0, 5, 5, 0]}
                isAnimationActive={false}
              />

            </BarChart>

          </ResponsiveContainer>

        )}

      </div>

    </div>

  );

}