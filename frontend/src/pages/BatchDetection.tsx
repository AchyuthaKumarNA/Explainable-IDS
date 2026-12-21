import { useState, useRef } from "react";
import axios from "axios";

import {
  UploadCloud,
  FileSpreadsheet,
  LoaderCircle,
  Database,
  ShieldCheck,
  ShieldAlert,
  TriangleAlert,
  Target,
  Clock,
  X,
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
import BatchPredictionTable from "../components/BatchPredictionTable";

import type { BatchResult } from "../types/batch";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

export default function BatchDetection() {

  const fileInput = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);

  const [result, setResult] =
    useState<BatchResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const selectFile = (selectedFile?: File) => {

    if (!selectedFile || loading) return;

    setError("");
    setResult(null);
    setFile(null);

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setError("Please upload a valid CSV file.");
      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected file is empty.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 20 MB.");
      return;
    }

    setFile(selectedFile);
  };

  const removeFile = () => {

    setFile(null);
    setResult(null);
    setError("");

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  };

  const analyzeBatch = async () => {

    if (!file || loading) return;

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();

    formData.append("file", file);

    try {

      const response = await api.post<BatchResult>(
        "/api/predict/batch",
        formData,
        {
          timeout: 120000,
        }
      );

      setResult(response.data);

    } catch (err) {

      if (axios.isAxiosError(err)) {

        const detail = err.response?.data?.detail;

        setError(
          typeof detail === "string"
            ? detail
            : "Batch analysis failed. Check the CSV format and backend connection."
        );

      } else {

        setError("An unexpected error occurred.");

      }

    } finally {

      setLoading(false);

    }
  };

  const summary = result?.summary;

  const attackDistribution = summary
    ? Object.entries(summary.class_distribution)
        .filter(([name]) => name !== "BENIGN")
        .map(([name, count]) => ({
          name,
          count,
        }))
        .sort((a, b) => b.count - a.count)
    : [];

  const trafficComposition = summary
    ? [
        {
          name: "Normal",
          value: summary.normal_count,
        },
        {
          name: "Attack",
          value: summary.attack_count,
        },
      ]
    : [];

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
          Batch Traffic Detection
        </h1>

        <p className="text-slate-400 mt-2">
          Upload a CSV dataset to detect and classify
          multiple network traffic records simultaneously.
        </p>

      </div>

      {/* Upload section */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-5">

          <FileSpreadsheet
            size={25}
            className="text-blue-400"
          />

          <h2 className="text-xl font-semibold text-white">
            Upload Network Traffic Dataset
          </h2>

        </div>

        <input
          ref={fileInput}
          type="file"
          accept=".csv"
          disabled={loading}
          className="hidden"
          onChange={(e) => {
            selectFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {!file ? (

          <button
            type="button"
            disabled={loading}
            onClick={() => fileInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              if (!loading) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              selectFile(e.dataTransfer.files[0]);
            }}
            className={`w-full border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
              dragging
                ? "border-blue-500 bg-blue-500/10"
                : "border-slate-700 hover:border-blue-500 hover:bg-slate-800/40"
            }`}
          >

            <UploadCloud
              size={55}
              className="mx-auto text-blue-400 mb-4"
            />

            <p className="text-lg font-medium text-white">
              Drag and drop your CSV file here
            </p>

            <p className="text-slate-400 mt-2">
              or click to browse files
            </p>

            <p className="text-xs text-slate-500 mt-4">
              CSV only · Maximum 20 MB · Up to 50,000 records
            </p>

          </button>

        ) : (

          <div className="flex items-center gap-4 bg-slate-950 border border-slate-700 rounded-xl p-5">

            <FileSpreadsheet
              size={36}
              className="text-green-400 shrink-0"
            />

            <div className="flex-1 min-w-0">

              <p className="text-white font-medium break-all">
                {file.name}
              </p>

              <p className="text-sm text-slate-500 mt-1">
                {(file.size / 1024 / 1024).toFixed(2)} MB
              </p>

            </div>

            <button
              onClick={removeFile}
              disabled={loading}
              className="p-2 text-slate-400 hover:text-red-400 disabled:opacity-30"
            >
              <X size={22} />
            </button>

          </div>

        )}

        <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 mt-5">

          <p className="text-sm text-blue-400 font-medium">
            Dataset Requirements
          </p>

          <ul className="text-sm text-slate-400 mt-2 list-disc pl-5 space-y-1">
            <li>CSV format with the required 69 model features.</li>
            <li>Feature names must match the trained model.</li>
            <li>Feature values must be numeric or supported missing values.</li>
            <li>
              Actual Label is optional and enables accuracy evaluation.
            </li>
          </ul>

        </div>

        <button
          onClick={analyzeBatch}
          disabled={!file || loading}
          className="mt-5 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white px-6 py-3 rounded-lg font-medium"
        >

          {loading ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <ShieldCheck size={20} />
          )}

          {loading ? "Analyzing Dataset..." : "Run Batch Detection"}

        </button>

      </div>

      {/* Errors */}

      {error && (

        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400">

          <TriangleAlert size={22} className="shrink-0" />

          <p>{error}</p>

        </div>

      )}

      {/* Loading */}

      {loading && (

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">

          <LoaderCircle
            size={40}
            className="animate-spin text-blue-400 mx-auto mb-4"
          />

          <h2 className="text-lg font-semibold text-white">
            Processing Network Traffic
          </h2>

          <p className="text-slate-400 mt-2">
            XGBoost is classifying the uploaded records.
          </p>

        </div>

      )}

      {/* Results */}

      {result && summary && (

        <>

          <div>

            <h2 className="text-2xl font-bold text-white">
              Batch Detection Results
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Classification completed for{" "}
              {summary.total_records.toLocaleString()} records.
            </p>

          </div>

          {/* Statistics */}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

            <StatCard
              title="Total Records"
              value={summary.total_records.toLocaleString()}
              description="Processed traffic records"
              icon={Database}
            />

            <StatCard
              title="Normal Traffic"
              value={summary.normal_count.toLocaleString()}
              description="Predicted benign records"
              icon={ShieldCheck}
              color="text-green-400"
            />

            <StatCard
              title="Detected Attacks"
              value={summary.attack_count.toLocaleString()}
              description="Predicted malicious records"
              icon={ShieldAlert}
              color="text-red-400"
            />

            <StatCard
              title="Attack Percentage"
              value={`${summary.attack_percentage.toFixed(2)}%`}
              description="Predicted malicious proportion"
              icon={Target}
              color="text-red-400"
            />

            <StatCard
              title="Low Confidence"
              value={summary.low_confidence_count}
              description="Predictions below 80% confidence"
              icon={TriangleAlert}
              color="text-amber-400"
            />

            <StatCard
              title="Execution Time"
              value={`${result.execution_time_seconds.toFixed(3)} s`}
              description="Backend prediction time"
              icon={Clock}
              color="text-cyan-400"
            />

            <StatCard
              title="Average Time / Record"
              value={`${(
                result.execution_time_seconds /
                Math.max(summary.total_records, 1) *
                1000
              ).toFixed(4)} ms`}
              description="Average backend time"
              icon={Clock}
              color="text-purple-400"
            />

            <StatCard
              title="Classification Accuracy"
              value={
                summary.accuracy !== undefined
                  ? `${summary.accuracy.toFixed(2)}%`
                  : "N/A"
              }
              description={
                summary.accuracy !== undefined
                  ? "Compared with supplied labels"
                  : "Actual labels not provided"
              }
              icon={Target}
              color="text-green-400"
            />

          </div>

          {/* Charts */}

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <div className="xl:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6">

              <h2 className="text-lg font-semibold text-white">
                Detected Attack Distribution
              </h2>

              <p className="text-sm text-slate-400 mb-5">
                Number of predictions for each attack category
              </p>

              {attackDistribution.length > 0 ? (

                <ResponsiveContainer
                  width="100%"
                  height={Math.max(
                    250,
                    attackDistribution.length * 32
                  )}
                >

                  <BarChart
                    data={attackDistribution}
                    layout="vertical"
                    margin={{ left: 10, right: 20 }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#334155"
                      horizontal={false}
                    />

                    <XAxis
                      type="number"
                      stroke="#94a3b8"
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={170}
                      stroke="#94a3b8"
                      fontSize={11}
                      interval={0}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={{ color: "#e2e8f0" }}
                      cursor={{ fill: "#ffffff08" }}
                    />

                    <Bar
                      dataKey="count"
                      name="Detected Records"
                      fill="#ef4444"
                      radius={[0, 5, 5, 0]}
                    />

                  </BarChart>

                </ResponsiveContainer>

              ) : (

                <p className="text-green-400 text-center py-20">
                  No malicious traffic was predicted.
                </p>

              )}

            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

              <h2 className="text-lg font-semibold text-white">
                Traffic Composition
              </h2>

              <p className="text-sm text-slate-400 mb-5">
                Predicted normal vs malicious traffic
              </p>

              <ResponsiveContainer width="100%" height={280}>

                <PieChart>

                  <Pie
                    data={trafficComposition}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={2}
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

                  <span className="text-white">
                    {summary.normal_count.toLocaleString()}
                  </span>

                </div>

                <div className="flex justify-between">

                  <span className="text-red-400">
                    Attack Traffic
                  </span>

                  <span className="text-white">
                    {summary.attack_count.toLocaleString()}
                  </span>

                </div>

              </div>

            </div>

          </div>

          {/* Prediction table */}

          <BatchPredictionTable
            predictions={result.predictions}
          />

          <p className="text-xs text-slate-500">
            These results represent model predictions, not
            independently confirmed security incidents.
            Accuracy is calculated only when actual labels
            are supplied.
          </p>

        </>

      )}

    </div>
  );
}