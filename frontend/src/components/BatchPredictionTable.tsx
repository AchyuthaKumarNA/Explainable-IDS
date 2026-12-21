import { useMemo, useState } from "react";

import {
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
} from "lucide-react";

import type { BatchPrediction } from "../types/batch";

import { exportPredictions } from "../utils/exportCSV";

interface Props {
  predictions: BatchPrediction[];
}

export default function BatchPredictionTable({
  predictions,
}: Props) {

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [attackType, setAttackType] = useState("All");
  const [lowConfidence, setLowConfidence] = useState(false);
  const [incorrectOnly, setIncorrectOnly] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const hasLabels = predictions.some(
    (item) => item.actual_label !== undefined
  );

  const attackTypes = useMemo(() => {
    return [...new Set(
      predictions.map((item) => item.attack_type)
    )].sort();
  }, [predictions]);

  const filtered = useMemo(() => {

    const query = search.toLowerCase().trim();

    return predictions
      .map((item, index) => ({
        ...item,
        recordIndex: index,
      }))
      .filter((item) => {

        const matchesSearch =
          item.attack_type.toLowerCase().includes(query) ||
          String(item.recordIndex).includes(query) ||
          (item.actual_label ?? "")
            .toLowerCase()
            .includes(query);

        const matchesStatus =
          status === "All" || item.status === status;

        const matchesAttack =
          attackType === "All" ||
          item.attack_type === attackType;

        const matchesConfidence =
          !lowConfidence || item.low_confidence;

        const matchesCorrectness =
          !incorrectOnly ||
          item.correct_prediction === false;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesAttack &&
          matchesConfidence &&
          matchesCorrectness
        );
      });

  }, [
    predictions,
    search,
    status,
    attackType,
    lowConfidence,
    incorrectOnly,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visibleRecords = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const inputStyle =
    "bg-slate-950 border border-slate-700 rounded-lg " +
    "px-3 py-2 text-sm text-slate-200 outline-none " +
    "focus:border-blue-500";

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-semibold text-white">
            Prediction Results
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Explore individual network traffic classifications.
          </p>
        </div>

        <button
          onClick={() => exportPredictions(predictions)}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
        >
          <Download size={18} />
          Export All Results
        </button>

      </div>

      {/* Filters */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="relative">

          <Search
            size={17}
            className="absolute left-3 top-3 text-slate-500"
          />

          <input
            type="text"
            placeholder="Search records..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className={`${inputStyle} w-full pl-10`}
          />

        </div>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={inputStyle}
        >
          <option value="All">All Traffic</option>
          <option value="Normal">Normal Traffic</option>
          <option value="Attack">Attack Traffic</option>
        </select>

        <select
          value={attackType}
          onChange={(e) => {
            setAttackType(e.target.value);
            setPage(1);
          }}
          className={inputStyle}
        >
          <option value="All">All Attack Types</option>

          {attackTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>

      </div>

      <div className="flex flex-wrap gap-6">

        <label className="flex items-center gap-2 text-sm text-slate-400">

          <input
            type="checkbox"
            checked={lowConfidence}
            onChange={(e) => {
              setLowConfidence(e.target.checked);
              setPage(1);
            }}
            className="accent-amber-500"
          />

          Low-confidence predictions only

        </label>

        {hasLabels && (

          <label className="flex items-center gap-2 text-sm text-slate-400">

            <input
              type="checkbox"
              checked={incorrectOnly}
              onChange={(e) => {
                setIncorrectOnly(e.target.checked);
                setPage(1);
              }}
              className="accent-red-500"
            />

            Incorrect predictions only

          </label>

        )}

        <button
          onClick={() => {
            setSearch("");
            setStatus("All");
            setAttackType("All");
            setLowConfidence(false);
            setIncorrectOnly(false);
            setPage(1);
          }}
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
              <th className="p-3">Index</th>
              <th className="p-3">Predicted Label</th>
              <th className="p-3">Confidence</th>
              <th className="p-3">Status</th>

              {hasLabels && (
                <>
                  <th className="p-3">Actual Label</th>
                  <th className="p-3">Correctness</th>
                </>
              )}

            </tr>

          </thead>

          <tbody>

            {visibleRecords.map((item) => (

              <tr
                key={item.recordIndex}
                className="border-b border-slate-800 hover:bg-slate-800/40"
              >

                <td className="p-3 text-slate-500">
                  {item.recordIndex}
                </td>

                <td className="p-3 text-slate-200 font-medium">
                  {item.attack_type}
                </td>

                <td className={`p-3 ${
                  item.low_confidence
                    ? "text-amber-400"
                    : "text-slate-300"
                }`}>
                  {item.confidence.toFixed(2)}%
                </td>

                <td className="p-3">

                  <span className={`px-3 py-1 rounded-full text-xs ${
                    item.status === "Attack"
                      ? "bg-red-500/10 text-red-400"
                      : "bg-green-500/10 text-green-400"
                  }`}>
                    {item.status}
                  </span>

                </td>

                {hasLabels && (
                  <>

                    <td className="p-3 text-slate-400">
                      {item.actual_label ?? "—"}
                    </td>

                    <td className={`p-3 ${
                      item.correct_prediction === undefined
                        ? "text-slate-500"
                        : item.correct_prediction
                        ? "text-green-400"
                        : "text-red-400"
                    }`}>
                      {item.correct_prediction === undefined
                        ? "—"
                        : item.correct_prediction
                        ? "Correct"
                        : "Incorrect"}
                    </td>

                  </>
                )}

              </tr>

            ))}

            {visibleRecords.length === 0 && (

              <tr>
                <td
                  colSpan={hasLabels ? 6 : 4}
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

        <p className="text-sm text-slate-400">
          Showing{" "}
          {filtered.length === 0
            ? 0
            : (currentPage - 1) * pageSize + 1}
          {" "}to{" "}
          {Math.min(
            currentPage * pageSize,
            filtered.length
          )}
          {" "}of {filtered.length.toLocaleString()} records
        </p>

        <div className="flex items-center gap-3">

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className={inputStyle}
          >
            <option value={10}>10 / page</option>
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
          </select>

          <button
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            className="p-2 rounded-lg bg-slate-800 text-white disabled:opacity-30"
          >
            <ChevronLeft size={20} />
          </button>

          <span className="text-sm text-slate-400">
            {currentPage} / {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
            className="p-2 rounded-lg bg-slate-800 text-white disabled:opacity-30"
          >
            <ChevronRight size={20} />
          </button>

        </div>

      </div>

    </div>
  );
}