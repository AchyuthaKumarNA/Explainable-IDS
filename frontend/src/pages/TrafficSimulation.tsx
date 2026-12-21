import {
  useEffect,
  useState,
} from "react";

import {
  Play,
  Pause,
  RotateCcw,
  Activity,
  Database,
  ShieldCheck,
  ShieldAlert,
  Target,
  Clock,
  TriangleAlert,
  ShieldOff,
} from "lucide-react";

import api from "../services/api";

import StatCard from "../components/StatCard";
import SimulationCharts from "../components/SimulationCharts";
import TrafficFeed from "../components/TrafficFeed";
import AttackAlerts from "../components/AttackAlerts";

import useTrafficSimulation from "../hooks/useTrafficSimulation";

import type {
  SimulationInfo,
  SimulationMode,
} from "../types/simulation";


export default function TrafficSimulation() {

  const simulation = useTrafficSimulation();

  const [info, setInfo] =
    useState<SimulationInfo | null>(null);

  const [infoError, setInfoError] = useState("");


  const [requestVersion, setRequestVersion] = useState(0);

  const loadInfo = () => {
    setInfoError("");
    setRequestVersion((version) => version + 1);
  };

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {

        const response = await api.get<SimulationInfo>(
          "/api/simulation/info", { signal: controller.signal }
        );

        if (controller.signal.aborted) return;
        setInfo(response.data);

      } catch {
        if (controller.signal.aborted) return;

        setInfoError(
          "Unable to load simulation dataset information."
        );

      }
    };

    void fetchData();

    return () => controller.abort();
  }, [requestVersion]);


  const { stats } = simulation;


  const accuracy = stats.total

    ? stats.correct / stats.total * 100

    : 0;


  const attackPercentage = stats.total

    ? stats.attacks / stats.total * 100

    : 0;


  const averagePredictionTime = stats.total

    ? stats.totalPredictionTime / stats.total * 1000

    : 0;


  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-3xl font-bold text-white">
            Traffic Simulation
          </h1>

          <p className="text-slate-400 mt-2">

            Continuous intrusion detection using
            simulated network traffic.

          </p>

        </div>

        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${
          simulation.running
            ? "bg-green-500/10 text-green-400"
            : "bg-slate-800 text-slate-400"
        }`}>

          <span className={`w-2.5 h-2.5 rounded-full ${
            simulation.running
              ? "bg-green-400 animate-pulse"
              : "bg-slate-500"
          }`} />

          {simulation.running
            ? "Simulation Running"
            : stats.total > 0
              ? "Simulation Paused"
              : "Simulation Idle"}

        </div>

      </div>


      {/* Simulation notice */}

      <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-4">

        <p className="text-blue-400 font-medium">
          Dataset Replay Mode
        </p>

        <p className="text-sm text-slate-400 mt-2">

          This module replays records from the CIC-IDS2017
          test dataset. Predictions are generated during
          simulation using XGBoost. No live network packets
          are captured.

        </p>

      </div>


      {/* Controls */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">

        <h2 className="text-xl font-semibold text-white">
          Simulation Controls
        </h2>


        <div className="flex flex-wrap items-end gap-5">

          <div>

            <label className="block text-sm text-slate-400 mb-2">
              Traffic Selection
            </label>

            <select
              value={simulation.mode}
              disabled={simulation.running}
              onChange={(e) =>
                simulation.setMode(
                  e.target.value as SimulationMode
                )
              }
              className="bg-slate-950 border border-slate-700 rounded-lg p-3 text-white disabled:opacity-50"
            >

              <option value="sequential">
                Sequential
              </option>

              <option value="random">
                Random
              </option>

            </select>

          </div>


          <div>

            <label className="block text-sm text-slate-400 mb-2">
              Simulation Speed
            </label>

            <select
              value={simulation.speed}
              disabled={simulation.running}
              onChange={(e) =>
                simulation.setSpeed(Number(e.target.value))
              }
              className="bg-slate-950 border border-slate-700 rounded-lg p-3 text-white disabled:opacity-50"
            >

              <option value={2000}>0.5× — Slow</option>
              <option value={1000}>1× — Normal</option>
              <option value={500}>2× — Fast</option>
              <option value={250}>4× — Very Fast</option>

            </select>

          </div>


          {!simulation.running ? (

            <button
              onClick={simulation.start}
              disabled={!info}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-5 py-3 rounded-lg"
            >

              <Play size={18} />

              {stats.total > 0 ? "Resume" : "Start"}

            </button>

          ) : (

            <button
              onClick={simulation.pause}
              className="flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white px-5 py-3 rounded-lg"
            >

              <Pause size={18} />

              Pause

            </button>

          )}


          <button
            onClick={simulation.reset}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-5 py-3 rounded-lg"
          >

            <RotateCcw size={18} />

            Reset

          </button>

        </div>


        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          <div className="bg-slate-950 rounded-lg p-4">

            <p className="text-sm text-slate-400">
              Available Dataset Records
            </p>

            <p className="text-xl font-bold text-white mt-2">

              {info?.total_records.toLocaleString() ?? "—"}

            </p>

          </div>


          <div className="bg-slate-950 rounded-lg p-4">

            <p className="text-sm text-slate-400">
              Next Sequential Index
            </p>

            <p className="text-xl font-bold text-blue-400 mt-2">

              {simulation.mode === "sequential"
                ? simulation.nextIndex
                : "Random"}

            </p>

          </div>


          <div className="bg-slate-950 rounded-lg p-4">

            <p className="text-sm text-slate-400">
              Delay Between Requests
            </p>

            <p className="text-xl font-bold text-purple-400 mt-2">

              {simulation.speed} ms

            </p>

          </div>

        </div>


        {(simulation.error || infoError) && (

          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400 text-sm">

            {simulation.error || infoError}

            {infoError && (

              <button
                onClick={loadInfo}
                className="ml-4 underline"
              >

                Retry

              </button>

            )}

          </div>

        )}

      </div>


      {/* Statistics */}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

        <StatCard
          title="Processed Traffic"
          value={stats.total}
          description="Total simulated events"
          icon={Database}
        />

        <StatCard
          title="Normal Traffic"
          value={stats.normal}
          description="Predicted benign events"
          icon={ShieldCheck}
          color="text-green-400"
        />

        <StatCard
          title="Detected Attacks"
          value={stats.attacks}
          description={`${attackPercentage.toFixed(2)}% of processed events`}
          icon={ShieldAlert}
          color="text-red-400"
        />

        <StatCard
          title="Simulation Accuracy"
          value={stats.total ? `${accuracy.toFixed(2)}%` : "—"}
          description="Correct multiclass predictions"
          icon={Target}
          color="text-green-400"
        />

        <StatCard
          title="False Positives"
          value={stats.falsePositives}
          description="Normal events flagged as attacks"
          icon={TriangleAlert}
          color="text-amber-400"
        />

        <StatCard
          title="False Negatives"
          value={stats.falseNegatives}
          description="Missed malicious events"
          icon={ShieldOff}
          color="text-red-400"
        />

        <StatCard
          title="Low Confidence"
          value={stats.lowConfidence}
          description="Predictions below 80%"
          icon={Activity}
          color="text-amber-400"
        />

        <StatCard
          title="Average Prediction Time"
          value={stats.total ? `${averagePredictionTime.toFixed(2)} ms` : "—"}
          description="Backend prediction service time"
          icon={Clock}
          color="text-purple-400"
        />

      </div>


      {/* Charts */}

      <SimulationCharts
        stats={stats}
        trend={simulation.trend}
      />


      {/* Alerts */}

      <AttackAlerts alerts={simulation.alerts} />


      {/* Traffic feed */}

      <TrafficFeed events={simulation.events} />


      <p className="text-xs text-slate-500">

        Simulation statistics apply only to processed events.
        Random selection and repeated dataset cycles may
        include duplicate records. These statistics do not
        replace the held-out model evaluation results.

      </p>

    </div>

  );

}