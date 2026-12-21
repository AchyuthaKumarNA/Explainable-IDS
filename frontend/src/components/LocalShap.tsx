import { useEffect, useState } from "react";

import {
  BrainCircuit,
  LoaderCircle,
  TriangleAlert,
} from "lucide-react";

import api from "../services/api";

import PredictionResult from "./PredictionResult";
import ShapChart from "./ShapChart";
import ShapWaterfall from "./ShapWaterfall";

import type { AnalysisResult } from "../types/analysis";
import type { DatasetStats } from "../types/dashboard";


export default function LocalShap() {

  const [index, setIndex] = useState("0");

  const [totalRecords, setTotalRecords] =
    useState<number | null>(null);

  const [analyzedIndex, setAnalyzedIndex] =
    useState<number | null>(null);

  const [result, setResult] =
    useState<AnalysisResult | null>(null);

  const [loading, setLoading] = useState(false);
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


  const explainRecord = async () => {

    const recordIndex = Number(index);

    if (
      index.trim() === "" ||
      !Number.isInteger(recordIndex) ||
      recordIndex < 0 ||
      totalRecords === null ||
      recordIndex >= totalRecords
    ) {

      setResult(null);
      setError("Please enter a valid record index.");
      return;

    }

    setLoading(true);
    setError("");
    setResult(null);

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

      setError("Unable to generate SHAP explanation.");

    } finally {

      setLoading(false);

    }
  };


  return (
    <div className="space-y-6">

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

        <h2 className="text-xl font-semibold text-white">
          Local Prediction Explanation
        </h2>

        <p className="text-slate-400 mt-2 mb-5">
          Investigate the contribution of individual features
          to a selected network traffic prediction.
        </p>

        <div className="flex flex-wrap gap-4 items-end">

          <div>

            <label className="block text-sm text-slate-400 mb-2">
              Record Index
            </label>

            <input
              type="number"
              min={0}
              max={totalRecords === null
                ? undefined
                : totalRecords - 1}
              value={index}
              disabled={loading}
              onChange={(e) => setIndex(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white"
            />

          </div>

          <button
            onClick={explainRecord}
            disabled={loading || totalRecords === null}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white rounded-lg px-5 py-3"
          >

            {loading ? (
              <LoaderCircle size={20} className="animate-spin" />
            ) : (
              <BrainCircuit size={20} />
            )}

            {loading
              ? "Explaining..."
              : "Explain Prediction"}

          </button>

        </div>

        <p className="text-xs text-slate-500 mt-3">

          {totalRecords === null
            ? "Loading dataset..."
            : `Valid indices: 0 to ${totalRecords - 1}`}

        </p>

      </div>


      {error && (

        <div className="flex items-center gap-3 bg-red-500/10 text-red-400 rounded-lg p-4">

          <TriangleAlert size={20} />

          {error}

        </div>

      )}


      {result && (

        <>

          <h2 className="text-xl font-semibold text-white">
            Explanation for Record #{analyzedIndex}
          </h2>

          <PredictionResult result={result} />

          <ShapWaterfall
            contributions={result.shap_explanation}
            baseValue={result.base_value}
            modelOutput={result.model_output}
          />

          <ShapChart
            contributions={result.shap_explanation}
            baseValue={result.base_value}
            modelOutput={result.model_output}
            predictedLabel={result.prediction.attack_type}
          />

        </>

      )}

    </div>
  );
}