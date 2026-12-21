import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
  ScanSearch,
  Sparkles,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";

import api from "../services/api";

import PredictionResult from "../components/PredictionResult";
import ShapChart from "../components/ShapChart";
import SecurityReport from "../components/SecurityReport";
import ShapWaterfall from "../components/ShapWaterfall";

import type { AnalysisResult } from "../types/analysis";
import type { DatasetStats } from "../types/dashboard";


const sampleRecords = [
  { index: 0, label: "DDoS — Correct prediction" },
  { index: 1, label: "Normal traffic" },
  { index: 100, label: "SSH-Patator" },
  { index: 84, label: "Brute Force — Misclassified" },
  { index: 7250, label: "Low-confidence prediction" },
  { index: 1837, label: "Missed attack" },
  { index: 177, label: "High-confidence false alarm" },
];


export default function TrafficAnalysis() {

  const [searchParams] = useSearchParams();

  const [index, setIndex] = useState(
    searchParams.get("index") || "0"
  );

  const [totalRecords, setTotalRecords] =
    useState<number | null>(null);

  const [analyzedIndex, setAnalyzedIndex] =
    useState<number | null>(null);

  const [result, setResult] =
    useState<AnalysisResult | null>(null);

  const [loading, setLoading] = useState(false);

  const [reportLoading, setReportLoading] = useState(false);

  const [error, setError] = useState("");


  useEffect(() => {

    api.get<DatasetStats>("/api/dataset/stats")
      .then((response) => {
        setTotalRecords(response.data.total_records);
      })
      .catch(() => {
        setError("Unable to retrieve dataset information.");
      });

  }, []);


  const analyzeTraffic = async () => {

    const recordIndex = Number(index);

    if (
      index.trim() === "" ||
      !Number.isInteger(recordIndex) ||
      recordIndex < 0 ||
      totalRecords === null ||
      recordIndex >= totalRecords
    ) {
      setError("Please enter a valid traffic record index.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setAnalyzedIndex(null);

    try {

      const response = await api.get<AnalysisResult>(
        "/api/test-analysis",
        {
          params: {
            index: recordIndex,
            include_report: false,
          },
        }
      );

      setResult(response.data);
      setAnalyzedIndex(recordIndex);

    } catch {

      setError(
        "Traffic analysis failed. Check the backend connection."
      );

    } finally {

      setLoading(false);

    }
  };


  const generateReport = async () => {

    if (analyzedIndex === null) return;

    setReportLoading(true);
    setError("");

    try {

      const response = await api.get<AnalysisResult>(
        "/api/test-analysis",
        {
          params: {
            index: analyzedIndex,
            include_report: true,
          },
          timeout: 120000,
        }
      );

      setResult(response.data);

      if (response.data.security_report_status !== "Generated") {
        setError(
          "Gemini report is currently unavailable. " +
          "Prediction and SHAP results remain available."
        );
      }

    } catch {

      setError(
        "Report generation failed. You can try again."
      );

    } finally {

      setReportLoading(false);

    }
  };


  const busy = loading || reportLoading;


  return (
    <div className="space-y-6">

      {/* Page introduction */}

      <div>

        <h1 className="text-3xl font-bold text-white">
          Network Traffic Analysis
        </h1>

        <p className="text-slate-400 mt-2">
          Analyze individual network flows using XGBoost,
          SHAP explainability and AI-generated security reports.
        </p>

      </div>


      {/* Input section */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <ScanSearch size={25} className="text-blue-400" />

          <h2 className="text-xl font-semibold text-white">
            Select Traffic Record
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
              max={totalRecords === null ? undefined : totalRecords - 1}
              value={index}
              disabled={busy}
              onChange={(e) => setIndex(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <p className="text-xs text-slate-500 mt-2">
              {totalRecords === null
                ? "Loading dataset information..."
                : `Available indices: 0 to ${totalRecords - 1}`}
            </p>

          </div>

          <div>

            <label className="block text-sm text-slate-400 mb-2">
              Quick Select Sample
            </label>

            <select
              value={
                sampleRecords.some(
                  (sample) => String(sample.index) === index
                )
                  ? index
                  : ""
              }
              disabled={busy}
              onChange={(e) => setIndex(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none"
            >

              <option value="" disabled>
                Choose a sample
              </option>

              {sampleRecords.map((sample) => (

                <option
                  key={sample.index}
                  value={sample.index}
                >
                  {sample.index} — {sample.label}
                </option>

              ))}

            </select>

          </div>

        </div>

        <button
          onClick={analyzeTraffic}
          disabled={busy || totalRecords === null}
          className="mt-6 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg px-6 py-3 font-medium text-white"
        >

          {loading ? (
            <LoaderCircle size={20} className="animate-spin" />
          ) : (
            <ScanSearch size={20} />
          )}

          {loading ? "Analyzing..." : "Analyze Traffic"}

        </button>

      </div>


      {/* Error handling */}

      {error && (

        <div className="flex items-center gap-3 bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 text-amber-400">

          <TriangleAlert size={22} className="shrink-0" />

          <p>{error}</p>

        </div>

      )}


      {/* Analysis results */}

      {result && (

        <>

          <div className="flex justify-between items-center">

            <h2 className="text-xl font-semibold text-white">
              Analysis Results — Record #{analyzedIndex}
            </h2>

          </div>

          <PredictionResult result={result} />


          <ShapChart
            contributions={result.shap_explanation}
            baseValue={result.base_value}
            modelOutput={result.model_output}
            predictedLabel={result.prediction.attack_type}
          />


          <ShapWaterfall
            contributions={result.shap_explanation}
            baseValue={result.base_value}
            modelOutput={result.model_output}
          />




          {/* Report generation */}

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

            <div className="flex items-center gap-3">

              <Sparkles size={28} className="text-purple-400" />

              <div>

                <h2 className="text-xl font-semibold text-white">
                  AI-Powered Security Report
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  Generate a detailed explanation using Google Gemini.
                </p>

              </div>

            </div>

            <button
              onClick={generateReport}
              disabled={busy}
              className="mt-5 flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-3 rounded-lg font-medium"
            >

              {reportLoading ? (
                <LoaderCircle size={20} className="animate-spin" />
              ) : (
                <Sparkles size={20} />
              )}

              {reportLoading
                ? "Generating Security Report..."
                : result.security_report
                ? "Regenerate Security Report"
                : "Generate Security Report"}

            </button>

            {reportLoading && (
              <p className="text-sm text-slate-400 mt-3">
                Gemini may take several seconds to respond.
                Please wait.
              </p>
            )}

          </div>


          {result.security_report && (

            <SecurityReport
              report={result.security_report}
              generationTime={
                result.performance.report_generation_seconds
              }
            />

          )}

        </>

      )}

    </div>
  );
}