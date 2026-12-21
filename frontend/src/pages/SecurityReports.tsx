import { useEffect, useMemo, useState } from "react";

import {
  FileText,
  Sparkles,
  LoaderCircle,
  TriangleAlert,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Download,
  Trash2,
  Search,
  Eye,
} from "lucide-react";

import api from "../services/api";

import StatCard from "../components/StatCard";
import SecurityReport from "../components/SecurityReport";
import PredictionResult from "../components/PredictionResult";
import ShapChart from "../components/ShapChart";

import {
  loadReports,
  saveReports,
} from "../utils/reportStorage";

import { exportReport } from "../utils/exportReport";

import type { SavedReport } from "../types/reports";
import type { AnalysisResult } from "../types/analysis";
import type { DatasetStats } from "../types/dashboard";


const riskColors: Record<string, string> = {
  Low: "bg-green-500/10 text-green-400",
  Medium: "bg-yellow-500/10 text-yellow-400",
  High: "bg-orange-500/10 text-orange-400",
  Critical: "bg-red-500/10 text-red-400",
};

const sampleRecords = [
  { index: 0, label: "DDoS" },
  { index: 1, label: "Normal Traffic" },
  { index: 100, label: "SSH-Patator" },
  { index: 84, label: "Misclassified Web Attack" },
  { index: 7250, label: "Low-confidence Prediction" },
  { index: 1837, label: "Missed Attack" },
];


export default function SecurityReports() {

  const [reports, setReports] =
    useState<SavedReport[]>(loadReports);

  const [selectedReport, setSelectedReport] =
    useState<SavedReport | null>(null);

  const [index, setIndex] = useState("0");

  const [totalRecords, setTotalRecords] =
    useState<number | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [storageWarning, setStorageWarning] = useState("");

  const [search, setSearch] = useState("");

  const [riskFilter, setRiskFilter] = useState("All");


  useEffect(() => {

    api.get<DatasetStats>("/api/dataset/stats")
      .then((response) => {
        setTotalRecords(response.data.total_records);
      })
      .catch(() => {
        setError("Unable to retrieve dataset information.");
      });

  }, []);


  const updateReports = (updated: SavedReport[]) => {

    setReports(updated);

    try {

      saveReports(updated);
      setStorageWarning("");

    } catch {

      setStorageWarning(
        "Browser storage is unavailable or full. " +
        "Changes may not persist after refreshing."
      );

    }
  };


  const generateReport = async () => {

    const recordIndex = Number(index);

    if (
      index.trim() === "" ||
      !Number.isInteger(recordIndex) ||
      recordIndex < 0 ||
      totalRecords === null ||
      recordIndex >= totalRecords
    ) {

      setError("Please enter a valid record index.");
      return;

    }

    setLoading(true);
    setError("");

    try {

      const response = await api.get<AnalysisResult>(
        "/api/test-analysis",
        {
          params: {
            index: recordIndex,
            include_report: true,
          },
          timeout: 120000,
        }
      );

      const analysis = response.data;

      if (
        analysis.security_report_status !== "Generated" ||
        !analysis.security_report
      ) {

        setError(
          "Gemini report is currently unavailable. " +
          "Please try again later."
        );

        return;
      }

      const newReport: SavedReport = {
        id: crypto.randomUUID(),
        recordIndex,
        createdAt: new Date().toISOString(),
        analysis,
      };

      updateReports([newReport, ...reports]);

      setSelectedReport(newReport);

    } catch {

      setError(
        "Report generation failed. " +
        "Check the backend connection and Gemini configuration."
      );

    } finally {

      setLoading(false);

    }
  };


  const deleteReport = (id: string) => {

    if (!window.confirm("Delete this security report?")) {
      return;
    }

    updateReports(
      reports.filter((report) => report.id !== id)
    );

    if (selectedReport?.id === id) {
      setSelectedReport(null);
    }
  };


  const filteredReports = useMemo(() => {

    const query = search.toLowerCase().trim();

    return reports.filter((item) => {

      const report = item.analysis.security_report;

      const matchesSearch =
        item.analysis.prediction.attack_type
          .toLowerCase()
          .includes(query) ||
        String(item.recordIndex).includes(query) ||
        (report?.summary ?? "")
          .toLowerCase()
          .includes(query);

      const matchesRisk =
        riskFilter === "All" ||
        report?.risk_level === riskFilter;

      return matchesSearch && matchesRisk;

    });

  }, [reports, search, riskFilter]);


  const highRiskReports = reports.filter((item) => {

    const risk = item.analysis.security_report?.risk_level;

    return risk === "High" || risk === "Critical";

  }).length;


  const normalReports = reports.filter(
    (item) => item.analysis.prediction.status === "Normal"
  ).length;


  const averageGenerationTime = reports.length
    ? reports.reduce(
        (sum, item) =>
          sum +
          item.analysis.performance.report_generation_seconds,
        0
      ) / reports.length
    : 0;


  return (
    <div className="space-y-6">

      {/* Introduction */}

      <div>

        <h1 className="text-3xl font-bold text-white">
          AI Security Reports
        </h1>

        <p className="text-slate-400 mt-2">
          Generate, manage and review AI-powered network
          security reports using Google Gemini.
        </p>

      </div>


      {/* Report statistics */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Generated Reports"
          value={reports.length}
          description="Reports saved in this browser"
          icon={FileText}
        />

        <StatCard
          title="High / Critical Risk"
          value={highRiskReports}
          description="AI-assigned advisory risk"
          icon={ShieldAlert}
          color="text-red-400"
        />

        <StatCard
          title="Normal Predictions"
          value={normalReports}
          description="Reports for predicted benign traffic"
          icon={ShieldCheck}
          color="text-green-400"
        />

        <StatCard
          title="Average Generation Time"
          value={`${averageGenerationTime.toFixed(2)} s`}
          description="Average Gemini response time"
          icon={Clock}
          color="text-purple-400"
        />

      </div>


      {/* Report generation */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-5">

          <Sparkles
            size={28}
            className="text-purple-400"
          />

          <h2 className="text-xl font-semibold text-white">
            Generate New Security Report
          </h2>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>

            <label className="block text-sm text-slate-400 mb-2">
              Record Index
            </label>

            <input
              type="number"
              min={0}
              max={
                totalRecords === null
                  ? undefined
                  : totalRecords - 1
              }
              value={index}
              disabled={loading}
              onChange={(e) => setIndex(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white"
            />

            <p className="text-xs text-slate-500 mt-2">
              {totalRecords === null
                ? "Loading dataset..."
                : `Available indices: 0 to ${totalRecords - 1}`}
            </p>

          </div>

          <div>

            <label className="block text-sm text-slate-400 mb-2">
              Quick Select Sample
            </label>

            <select
              disabled={loading}
              value={
                sampleRecords.some(
                  (item) => String(item.index) === index
                )
                  ? index
                  : ""
              }
              onChange={(e) => setIndex(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white"
            >

              <option value="" disabled>
                Choose a sample
              </option>

              {sampleRecords.map((item) => (

                <option
                  key={item.index}
                  value={item.index}
                >
                  {item.index} — {item.label}
                </option>

              ))}

            </select>

          </div>

        </div>

        <button
          onClick={generateReport}
          disabled={loading || totalRecords === null}
          className="mt-6 flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium"
        >

          {loading ? (
            <LoaderCircle
              size={20}
              className="animate-spin"
            />
          ) : (
            <Sparkles size={20} />
          )}

          {loading
            ? "Generating Report..."
            : "Generate Security Report"}

        </button>

        <p className="text-xs text-slate-500 mt-3">
          Generating a new report sends the model explanation
          to Google Gemini. Previously saved reports can be
          viewed without another API request.
        </p>

      </div>


      {/* Error messages */}

      {error && (

        <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-lg p-4 text-red-400">

          <TriangleAlert size={22} className="shrink-0" />

          {error}

        </div>

      )}

      {storageWarning && (

        <div className="bg-amber-500/10 text-amber-400 rounded-lg p-4">

          {storageWarning}

        </div>

      )}


      {/* Loading */}

      {loading && (

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-10 text-center">

          <LoaderCircle
            size={40}
            className="animate-spin text-purple-400 mx-auto mb-4"
          />

          <h2 className="text-lg font-semibold text-white">
            Generating Security Analysis
          </h2>

          <p className="text-slate-400 mt-2">
            XGBoost classification, SHAP explanation and
            Gemini report generation are being processed.
          </p>

        </div>

      )}


      {/* Report history */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">

        <div>

          <h2 className="text-xl font-semibold text-white">
            Report History
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            View and manage previously generated reports.
          </p>

        </div>


        {/* Filters */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-500"
            />

            <input
              type="text"
              placeholder="Search reports..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white"
            />

          </div>

          <select
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white"
          >

            <option value="All">All Risk Levels</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
            <option value="Critical">Critical Risk</option>

          </select>

        </div>


        {/* History table */}

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-800 text-slate-400">

              <tr>
                <th className="p-3">Record</th>
                <th className="p-3">Prediction</th>
                <th className="p-3">Confidence</th>
                <th className="p-3">Risk</th>
                <th className="p-3">Generated At</th>
                <th className="p-3">Actions</th>
              </tr>

            </thead>

            <tbody>

              {filteredReports.map((item) => {

                const prediction = item.analysis.prediction;

                const risk =
                  item.analysis.security_report?.risk_level ??
                  "Unknown";

                return (

                  <tr
                    key={item.id}
                    className="border-b border-slate-800 hover:bg-slate-800/40"
                  >

                    <td className="p-3 text-slate-400">
                      #{item.recordIndex}
                    </td>

                    <td className="p-3 text-white">
                      {prediction.attack_type}
                    </td>

                    <td className={`p-3 ${
                      prediction.low_confidence
                        ? "text-amber-400"
                        : "text-slate-300"
                    }`}>
                      {prediction.confidence.toFixed(2)}%
                    </td>

                    <td className="p-3">

                      <span className={`px-3 py-1 rounded-full text-xs ${
                        riskColors[risk] ??
                        "bg-slate-800 text-slate-400"
                      }`}>
                        {risk}
                      </span>

                    </td>

                    <td className="p-3 text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>

                    <td className="p-3">

                      <div className="flex gap-3">

                        <button
                          title="View report"
                          aria-label="View report"
                          onClick={() => setSelectedReport(item)}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          <Eye size={19} />
                        </button>

                        <button
                          title="Download report"
                          aria-label="Download report"
                          onClick={() => exportReport(item)}
                          className="text-green-400 hover:text-green-300"
                        >
                          <Download size={19} />
                        </button>

                        <button
                          title="Delete report"
                          aria-label="Delete report"
                          disabled={loading}
                          onClick={() => deleteReport(item.id)}
                          className="text-red-400 hover:text-red-300 disabled:opacity-40"
                        >
                          <Trash2 size={19} />
                        </button>

                      </div>

                    </td>

                  </tr>

                );
              })}

              {filteredReports.length === 0 && (

                <tr>

                  <td
                    colSpan={6}
                    className="p-10 text-center text-slate-500"
                  >
                    {reports.length === 0
                      ? "No security reports generated yet."
                      : "No matching reports found."}
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

        <p className="text-sm text-slate-500">
          Showing {filteredReports.length} of {reports.length} reports
        </p>

      </div>


      {/* Selected report */}

      {selectedReport && (

        <div className="space-y-6">

          <div className="flex flex-wrap justify-between items-center gap-4">

            <div>

              <h2 className="text-2xl font-bold text-white">
                Security Report — Record #{selectedReport.recordIndex}
              </h2>

              <p className="text-sm text-slate-400 mt-1">
                Generated on{" "}
                {new Date(
                  selectedReport.createdAt
                ).toLocaleString()}
              </p>

            </div>

            <button
              onClick={() => exportReport(selectedReport)}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg"
            >
              <Download size={19} />
              Download Report
            </button>

          </div>


          <PredictionResult
            result={selectedReport.analysis}
          />


          {selectedReport.analysis.security_report && (

            <SecurityReport
              report={selectedReport.analysis.security_report}
              generationTime={
                selectedReport.analysis.performance
                  .report_generation_seconds
              }
            />

          )}


          <ShapChart
            contributions={
              selectedReport.analysis.shap_explanation
            }
            baseValue={
              selectedReport.analysis.base_value
            }
            modelOutput={
              selectedReport.analysis.model_output
            }
            predictedLabel={
              selectedReport.analysis.prediction.attack_type
            }
          />

        </div>

      )}

    </div>
  );
}