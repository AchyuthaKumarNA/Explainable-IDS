import { useEffect, useState } from "react";

import {
  Database,
  Target,
  ShieldCheck,
  TriangleAlert,
  Layers,
  Network,
  ShieldAlert,
  CheckCircle,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import api from "../services/api";
import StatCard from "../components/StatCard";

import type {
  ModelMetrics,
  DatasetStats,
} from "../types/dashboard";


export default function Dashboard() {

  const [metrics, setMetrics] =
    useState<ModelMetrics | null>(null);

  const [stats, setStats] =
    useState<DatasetStats | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");


  useEffect(() => {

    const fetchData = async () => {

      try {

        const [metricsResponse, statsResponse] =
          await Promise.all([
            api.get<ModelMetrics>("/api/metrics"),
            api.get<DatasetStats>("/api/dataset/stats"),
          ]);

        setMetrics(metricsResponse.data);
        setStats(statsResponse.data);

      } catch {

        setError("Unable to load dashboard data.");

      } finally {

        setLoading(false);

      }
    };

    fetchData();

  }, []);


  if (loading) {
    return (
      <div className="text-center py-20 text-slate-400">
        Loading dashboard...
      </div>
    );
  }


  if (error || !metrics || !stats) {
    return (
      <div className="bg-red-500/10 text-red-400 p-5 rounded-xl">
        {error || "Dashboard data unavailable."}
      </div>
    );
  }


  const xgb = metrics.multiclass_metrics.find(
    (item) => item.Model === "XGBoost"
  );

  const binary = metrics.binary_metrics.find(
    (item) => item.Model === "XGBoost"
  );


  if (!xgb || !binary) {
    return (
      <div className="text-red-400">
        XGBoost evaluation metrics not found.
      </div>
    );
  }


  const attackDistribution = Object.entries(
    stats.class_distribution
  )
    .filter(([name]) => name !== "BENIGN")
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count);


  const trafficComposition = [
    {
      name: "Normal",
      value: stats.normal_records,
    },
    {
      name: "Attack",
      value: stats.attack_records,
    },
  ];


  const modelComparison = metrics.multiclass_metrics.map(
    (item) => ({
      model: item.Model,
      Accuracy: item["Accuracy (%)"],
      "Balanced Accuracy": item["Balanced Accuracy (%)"],
      "F1-score": item["F1-score (%)"],
    })
  );


  const tooltipStyle = {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    borderRadius: "8px",
    color: "#e2e8f0",
  };


  return (

    <div className="space-y-6">

      {/* Introduction */}

      <div>
        <h1 className="text-3xl font-bold text-white">
          Security Overview
        </h1>

        <p className="text-slate-400 mt-2">
          Network intrusion detection performance on the
          held-out CIC-IDS2017 test dataset.
        </p>
      </div>


      {/* Primary statistics */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Test Records"
          value={stats.total_records.toLocaleString()}
          description="Held-out evaluation dataset"
          icon={Database}
        />

        <StatCard
          title="Model Accuracy"
          value={`${xgb["Accuracy (%)"].toFixed(2)}%`}
          description="Multiclass classification"
          icon={Target}
        />

        <StatCard
          title="Attack Detection Rate"
          value={`${binary["Recall (%)"].toFixed(2)}%`}
          description="Binary attack recall"
          icon={ShieldCheck}
          color="text-green-400"
        />

        <StatCard
          title="False Positive Rate"
          value={`${binary["False Positive Rate (%)"].toFixed(2)}%`}
          description="Normal traffic flagged as attack"
          icon={TriangleAlert}
          color="text-amber-400"
        />

      </div>


      {/* Secondary statistics */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Traffic Features"
          value={stats.total_features}
          description="Features used by XGBoost"
          icon={Layers}
          color="text-purple-400"
        />

        <StatCard
          title="Traffic Classes"
          value={stats.total_classes}
          description="Normal and attack categories"
          icon={Network}
          color="text-cyan-400"
        />

        <StatCard
          title="Missed Attacks"
          value={binary["Missed Attacks"]}
          description="False negatives on test data"
          icon={ShieldAlert}
          color="text-red-400"
        />

        <StatCard
          title="Macro F1-score"
          value={`${xgb["F1-score (%)"].toFixed(2)}%`}
          description="Equal importance to each class"
          icon={CheckCircle}
          color="text-green-400"
        />

      </div>


      {/* Traffic distribution charts */}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">

          <h2 className="text-lg font-semibold text-white">
            Attack Distribution
          </h2>

          <p className="text-sm text-slate-400 mb-6">
            Actual attack categories in the test dataset
          </p>

          <ResponsiveContainer width="100%" height={440}>

            <BarChart
              data={attackDistribution}
              layout="vertical"
              margin={{ left: 15, right: 20 }}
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
                dataKey="name"
                type="category"
                width={155}
                stroke="#94a3b8"
                fontSize={11}
                interval={0}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                cursor={{ fill: "#ffffff08" }}
              />

              <Bar
                dataKey="count"
                name="Records"
                fill="#3b82f6"
                radius={[0, 5, 5, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>


        {/* Normal vs attack traffic */}

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

          <h2 className="text-lg font-semibold text-white">
            Traffic Composition
          </h2>

          <p className="text-sm text-slate-400 mb-4">
            Normal vs malicious traffic
          </p>

          <ResponsiveContainer width="100%" height={260}>

            <PieChart>

              <Pie
                data={trafficComposition}
                dataKey="value"
                nameKey="name"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={3}
                stroke="none"
              >
                <Cell fill="#22c55e" />
                <Cell fill="#ef4444" />
              </Pie>

              <Tooltip contentStyle={tooltipStyle} />

              <Legend />

            </PieChart>

          </ResponsiveContainer>


          <div className="space-y-4 mt-5">

            <div className="flex justify-between">
              <span className="text-green-400">
                Normal Traffic
              </span>

              <span className="text-white font-semibold">
                {stats.normal_records.toLocaleString()}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-red-400">
                Attack Traffic
              </span>

              <span className="text-white font-semibold">
                {stats.attack_records.toLocaleString()}
              </span>
            </div>

            <div className="border-t border-slate-800 pt-4 flex justify-between">

              <span className="text-slate-400">
                Attack Percentage
              </span>

              <span className="text-red-400 font-bold">
                {(
                  stats.attack_records /
                  stats.total_records *
                  100
                ).toFixed(2)}%
              </span>

            </div>

          </div>

        </div>

      </div>


      {/* Model comparison */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-lg font-semibold text-white">
          Model Performance Comparison
        </h2>

        <p className="text-sm text-slate-400 mb-6">
          Random Forest baseline vs deployed XGBoost model
        </p>

        <ResponsiveContainer width="100%" height={320}>

          <BarChart data={modelComparison}>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
            />

            <XAxis
              dataKey="model"
              stroke="#94a3b8"
            />

            <YAxis
              domain={[0, 100]}
              stroke="#94a3b8"
              unit="%"
            />

            <Tooltip contentStyle={tooltipStyle} />

            <Legend />

            <Bar
              dataKey="Accuracy"
              fill="#3b82f6"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="Balanced Accuracy"
              fill="#8b5cf6"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="F1-score"
              fill="#22c55e"
              radius={[5, 5, 0, 0]}
            />

          </BarChart>

        </ResponsiveContainer>

      </div>


      {/* Dataset information */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-lg font-semibold text-white mb-5">
          System Information
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">

          {[
            ["Dataset", stats.dataset],
            ["Detection Model", metrics.model],
            ["Explainability", "SHAP"],
            ["Report Generation", "Google Gemini"],
            ["Evaluation Type", metrics.evaluation_type],
            ["Total Features", stats.total_features],
            ["Traffic Classes", stats.total_classes],
            ["Backend", "FastAPI"],
          ].map(([label, value]) => (

            <div key={label}>

              <p className="text-sm text-slate-500">
                {label}
              </p>

              <p className="text-slate-200 font-medium mt-1">
                {value}
              </p>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
}