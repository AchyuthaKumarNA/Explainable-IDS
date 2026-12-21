import { useEffect, useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  AlertTriangle,
  ShieldAlert,
  ShieldOff,
  Target,
  Activity,
  Layers,
  Search,
  Download,
  BrainCircuit,
  LoaderCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import api from "../services/api";

import StatCard from "../components/StatCard";
import ErrorCharts from "../components/ErrorCharts";

import {
  analyzeErrors,
  getConfusedPairs,
} from "../utils/errorAnalysis";

import {
  exportErrors,
} from "../utils/exportErrors";

import type {
  ErrorAnalysisData,
} from "../types/errors";


const errorColors: Record<string, string> = {

  "False Positive":
    "bg-amber-500/10 text-amber-400",

  "False Negative":
    "bg-red-500/10 text-red-400",

  "Attack Subtype Error":
    "bg-purple-500/10 text-purple-400",

};


export default function ErrorAnalysis() {

  const navigate = useNavigate();

  const [data, setData] =
    useState<ErrorAnalysisData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [errorFilter, setErrorFilter] =
    useState("All");

  const [confidenceFilter, setConfidenceFilter] =
    useState("All");

  const [sortBy, setSortBy] =
    useState("confidence-asc");

  const [page, setPage] = useState(1);

  const [pageSize, setPageSize] = useState(20);


  const [requestVersion, setRequestVersion] = useState(0);

  const loadErrors = () => {
    setLoading(true);
    setError("");
    setRequestVersion((version) => version + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {

        const response =
          await api.get<ErrorAnalysisData>(
            "/api/metrics/misclassified", { signal: controller.signal }
          );

        if (controller.signal.aborted) return;
        setData(response.data);
        setPage(1);

      } catch {
        if (controller.signal.aborted) return;

        setError(
          "Unable to retrieve misclassified records. " +
          "Check the backend connection."
        );

      } finally {

        if (!controller.signal.aborted) setLoading(false);

      }
    };

    void fetchData();

    return () => controller.abort();
  }, [requestVersion]);


  const records = useMemo(
    () => analyzeErrors(data?.records ?? []),
    [data]
  );


  const falsePositives = records.filter(
    (r) => r.error_type === "False Positive"
  ).length;


  const falseNegatives = records.filter(
    (r) => r.error_type === "False Negative"
  ).length;


  const subtypeErrors = records.filter(
    (r) => r.error_type === "Attack Subtype Error"
  ).length;


  const highConfidenceErrors = records.filter(
    (r) => r["Confidence (%)"] >= 90
  ).length;


  const lowConfidenceErrors = records.filter(
    (r) => r["Confidence (%)"] < 80
  ).length;


  const averageConfidence = records.length
    ? records.reduce(
        (sum, r) => sum + r["Confidence (%)"],
        0
      ) / records.length
    : 0;


  const filteredRecords = useMemo(() => {

    const query = search.toLowerCase().trim();

    const filtered = records.filter((record) => {

      const confidence = record["Confidence (%)"];

      const matchesSearch =
        String(record.record_index).includes(query) ||
        record["Actual Label"]
          .toLowerCase()
          .includes(query) ||
        record["Predicted Label"]
          .toLowerCase()
          .includes(query);

      const matchesError =
        errorFilter === "All" ||
        record.error_type === errorFilter;

      const matchesConfidence =
        confidenceFilter === "All" ||

        (
          confidenceFilter === "Low" &&
          confidence < 80
        ) ||

        (
          confidenceFilter === "Medium" &&
          confidence >= 80 &&
          confidence < 90
        ) ||

        (
          confidenceFilter === "High" &&
          confidence >= 90
        );

      return (
        matchesSearch &&
        matchesError &&
        matchesConfidence
      );

    });


    return filtered.sort((a, b) => {

      switch (sortBy) {

        case "confidence-desc":
          return (
            b["Confidence (%)"] -
            a["Confidence (%)"]
          );

        case "index":
          return a.record_index - b.record_index;

        case "actual":
          return a["Actual Label"].localeCompare(
            b["Actual Label"]
          );

        default:
          return (
            a["Confidence (%)"] -
            b["Confidence (%)"]
          );
      }
    });

  }, [
    records,
    search,
    errorFilter,
    confidenceFilter,
    sortBy,
  ]);


  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );


  const confusedPairs = useMemo(
    () => getConfusedPairs(records),
    [records]
  );


  const resetFilters = () => {

    setSearch("");
    setErrorFilter("All");
    setConfidenceFilter("All");
    setSortBy("confidence-asc");
    setPage(1);

  };


  if (loading) {

    return (

      <div className="flex flex-col items-center justify-center py-24">

        <LoaderCircle
          size={45}
          className="animate-spin text-blue-400"
        />

        <p className="text-slate-400 mt-5">
          Loading error analysis...
        </p>

      </div>

    );
  }


  if (error || !data) {

    return (

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">

        <AlertTriangle
          size={35}
          className="text-red-400 mb-4"
        />

        <p className="text-red-400">
          {error || "Error analysis unavailable."}
        </p>

        <button
          onClick={loadErrors}
          className="mt-5 bg-blue-600 text-white px-5 py-3 rounded-lg"
        >
          Retry
        </button>

      </div>

    );
  }


  return (
    <div className="space-y-6">

      {/* Page header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold text-white">
            Error Analysis
          </h1>

          <p className="text-slate-400 mt-2">
            Investigate incorrect predictions and identify
            limitations of the XGBoost intrusion detection model.
          </p>

        </div>

        <button
          onClick={loadErrors}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-3 rounded-lg"
        >

          <RefreshCw size={18} />

          Refresh Results

        </button>

      </div>


      {/* Statistics */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Total Misclassifications"
          value={data.misclassified_count}
          description={`Out of ${data.total_records.toLocaleString()} test records`}
          icon={AlertTriangle}
          color="text-red-400"
        />

        <StatCard
          title="Misclassification Rate"
          value={`${data.misclassification_rate.toFixed(2)}%`}
          description="Multiclass classification errors"
          icon={Target}
          color="text-amber-400"
        />

        <StatCard
          title="False Positives"
          value={falsePositives}
          description="Normal traffic flagged as attack"
          icon={ShieldAlert}
          color="text-amber-400"
        />

        <StatCard
          title="False Negatives"
          value={falseNegatives}
          description="Malicious traffic missed"
          icon={ShieldOff}
          color="text-red-400"
        />

        <StatCard
          title="Attack Subtype Errors"
          value={subtypeErrors}
          description="Attack detected, wrong category"
          icon={Layers}
          color="text-purple-400"
        />

        <StatCard
          title="High-Confidence Errors"
          value={highConfidenceErrors}
          description="Incorrect predictions with ≥90% confidence"
          icon={AlertTriangle}
          color="text-red-400"
        />

        <StatCard
          title="Low-Confidence Errors"
          value={lowConfidenceErrors}
          description="Incorrect predictions below 80%"
          icon={Activity}
          color="text-amber-400"
        />

        <StatCard
          title="Average Error Confidence"
          value={`${averageConfidence.toFixed(2)}%`}
          description="Average confidence of incorrect predictions"
          icon={BrainCircuit}
          color="text-blue-400"
        />

      </div>


      {/* Charts */}

      <ErrorCharts records={records} />


      {/* Error table */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div>

            <h2 className="text-xl font-semibold text-white">
              Misclassified Records
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Inspect incorrect predictions and their explanations
            </p>

          </div>

          <button
            onClick={() => exportErrors(filteredRecords)}
            disabled={filteredRecords.length === 0}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 py-3 rounded-lg"
          >

            <Download size={18} />

            Export CSV

          </button>

        </div>


        {/* Filters */}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">

          <div className="relative">

            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-500"
            />

            <input
              type="text"
              placeholder="Search index or class..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white text-sm"
            />

          </div>


          <select
            value={errorFilter}
            onChange={(e) => {
              setErrorFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-3 text-white text-sm"
          >

            <option value="All">All Error Types</option>

            <option value="False Positive">
              False Positives
            </option>

            <option value="False Negative">
              False Negatives
            </option>

            <option value="Attack Subtype Error">
              Attack Subtype Errors
            </option>

          </select>


          <select
            value={confidenceFilter}
            onChange={(e) => {
              setConfidenceFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-3 text-white text-sm"
          >

            <option value="All">All Confidence Levels</option>

            <option value="Low">
              Low Confidence (below 80%)
            </option>

            <option value="Medium">
              Medium Confidence (80–90%)
            </option>

            <option value="High">
              High Confidence (90% and above)
            </option>

          </select>


          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-3 text-white text-sm"
          >

            <option value="confidence-asc">
              Lowest Confidence First
            </option>

            <option value="confidence-desc">
              Highest Confidence First
            </option>

            <option value="index">
              Record Index
            </option>

            <option value="actual">
              Actual Class
            </option>

          </select>

        </div>


        <div className="flex justify-between items-center">

          <p className="text-sm text-slate-400">
            {filteredRecords.length} matching records
          </p>

          <button
            onClick={resetFilters}
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            Reset Filters
          </button>

        </div>


        {/* Table */}

        <div className="overflow-x-auto">

          <table className="w-full text-sm text-left">

            <thead className="bg-slate-800 text-slate-400">

              <tr>
                <th className="p-3">Record</th>
                <th className="p-3">Actual Class</th>
                <th className="p-3">Predicted Class</th>
                <th className="p-3">Confidence</th>
                <th className="p-3">Error Type</th>
                <th className="p-3">Action</th>
              </tr>

            </thead>

            <tbody>

              {visibleRecords.map((record) => (

                <tr
                  key={record.record_index}
                  className="border-b border-slate-800 hover:bg-slate-800/40"
                >

                  <td className="p-3 text-slate-400">
                    #{record.record_index}
                  </td>

                  <td className="p-3 text-green-400">
                    {record["Actual Label"]}
                  </td>

                  <td className="p-3 text-red-400">
                    {record["Predicted Label"]}
                  </td>

                  <td className={`p-3 font-medium ${
                    record["Confidence (%)"] >= 90
                      ? "text-red-400"
                      : record["Confidence (%)"] < 80
                        ? "text-amber-400"
                        : "text-slate-300"
                  }`}>

                    {record["Confidence (%)"].toFixed(4)}%

                  </td>

                  <td className="p-3">

                    <span className={`px-3 py-1 rounded-full text-xs whitespace-nowrap ${
                      errorColors[record.error_type]
                    }`}>

                      {record.error_type}

                    </span>

                  </td>

                  <td className="p-3">

                    <button
                      onClick={() =>
                        navigate(
                          `/analysis?index=${record.record_index}`
                        )
                      }
                      className="flex items-center gap-2 text-blue-400 hover:text-blue-300 whitespace-nowrap"
                    >

                      <BrainCircuit size={17} />

                      Explain

                    </button>

                  </td>

                </tr>

              ))}

              {visibleRecords.length === 0 && (

                <tr>

                  <td
                    colSpan={6}
                    className="p-10 text-center text-slate-500"
                  >
                    No matching records found.
                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>


        {/* Pagination */}

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div className="flex items-center gap-3">

            <span className="text-sm text-slate-400">
              Rows per page
            </span>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
            >

              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
              <option value={100}>100</option>

            </select>

          </div>

          <div className="flex items-center gap-4">

            <button
              disabled={currentPage === 1}
              onClick={() =>
                setPage(currentPage - 1)
              }
              className="p-2 bg-slate-800 rounded-lg disabled:opacity-30"
            >

              <ChevronLeft size={20} />

            </button>

            <span className="text-sm text-slate-400">
              Page {currentPage} of {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                setPage(currentPage + 1)
              }
              className="p-2 bg-slate-800 rounded-lg disabled:opacity-30"
            >

              <ChevronRight size={20} />

            </button>

          </div>

        </div>

      </div>


      {/* Findings */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">

        <h2 className="text-xl font-semibold text-white">
          Key Error Analysis Findings
        </h2>

        {confusedPairs.length > 0 && (

          <div className="bg-purple-500/5 border border-purple-500/20 rounded-lg p-5">

            <h3 className="text-purple-400 font-semibold">
              Most Frequently Confused Classes
            </h3>

            <p className="text-slate-300 mt-3">

              {confusedPairs[0].actual}

              {" → "}

              {confusedPairs[0].predicted}

            </p>

            <p className="text-sm text-slate-400 mt-2">

              This combination accounts for{" "}

              {confusedPairs[0].count} errors (

              {(
                confusedPairs[0].count /
                records.length *
                100
              ).toFixed(2)}% of all misclassifications).

            </p>

          </div>

        )}


        <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-5">

          <h3 className="text-red-400 font-semibold">
            Missed Attack Risk
          </h3>

          <p className="text-sm text-slate-400 mt-2">

            {falseNegatives} malicious records were
            classified as normal traffic. Such errors
            are particularly important because they
            may allow malicious activity to go undetected.

          </p>

        </div>


        <div className="bg-amber-500/5 border border-amber-500/20 rounded-lg p-5">

          <h3 className="text-amber-400 font-semibold">
            Confidence Reliability
          </h3>

          <p className="text-sm text-slate-400 mt-2">

            {highConfidenceErrors} incorrect predictions
            have confidence scores of at least 90%.

            High model confidence does not guarantee
            correct classification.

          </p>

        </div>


        <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-5">

          <h3 className="text-blue-400 font-semibold">
            Explainable AI Investigation
          </h3>

          <p className="text-sm text-slate-400 mt-2">

            Use the Explain button to investigate individual
            errors using SHAP feature contributions.

            SHAP explains the model's prediction but does
            not independently establish the true cause
            of a classification error.

          </p>

        </div>

      </div>

    </div>
  );
}