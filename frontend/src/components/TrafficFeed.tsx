import { useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  ShieldCheck,
  ShieldAlert,
} from "lucide-react";

import type {
  TrafficEvent,
} from "../types/simulation";


interface Props {
  events: TrafficEvent[];
}


export default function TrafficFeed({
  events,
}: Props) {

  const navigate = useNavigate();

  const [filter, setFilter] = useState("All");

  const filtered = events.filter((event) =>

    filter === "All" ||

    event.prediction.status === filter

  );


  return (

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <div className="flex flex-wrap justify-between items-center gap-4 mb-5">

        <div>

          <h2 className="text-xl font-semibold text-white">
            Incoming Traffic Feed
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            Most recent 100 simulated traffic events
          </p>

        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-slate-950 border border-slate-700 rounded-lg p-3 text-white text-sm"
        >

          <option value="All">All Traffic</option>
          <option value="Normal">Normal Traffic</option>
          <option value="Attack">Attack Traffic</option>

        </select>

      </div>


      <div className="overflow-auto max-h-[500px]">

        <table className="w-full text-sm text-left">

          <thead className="bg-slate-800 text-slate-400 sticky top-0">

            <tr>

              <th className="p-3">Time</th>
              <th className="p-3">Record</th>
              <th className="p-3">Prediction</th>
              <th className="p-3">Confidence</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actual Class</th>
              <th className="p-3">Result</th>
              <th className="p-3">Action</th>

            </tr>

          </thead>

          <tbody>

            {filtered.map((event) => {

              const isAttack =
                event.prediction.status === "Attack";

              return (

                <tr
                  key={event.event_id}
                  className="border-b border-slate-800 hover:bg-slate-800/40"
                >

                  <td className="p-3 text-slate-400 whitespace-nowrap">
                    {event.timestamp}
                  </td>

                  <td className="p-3 text-slate-300">
                    #{event.record_index}
                  </td>

                  <td className="p-3 text-white">
                    {event.prediction.attack_type}
                  </td>

                  <td className={`p-3 ${
                    event.prediction.low_confidence
                      ? "text-amber-400"
                      : "text-slate-300"
                  }`}>

                    {event.prediction.confidence.toFixed(2)}%

                  </td>

                  <td className="p-3">

                    <span className={`flex items-center gap-2 ${
                      isAttack
                        ? "text-red-400"
                        : "text-green-400"
                    }`}>

                      {isAttack
                        ? <ShieldAlert size={16} />
                        : <ShieldCheck size={16} />
                      }

                      {event.prediction.status}

                    </span>

                  </td>

                  <td className="p-3 text-slate-400">
                    {event.actual_label}
                  </td>

                  <td className={`p-3 ${
                    event.correct_prediction
                      ? "text-green-400"
                      : "text-red-400"
                  }`}>

                    {event.correct_prediction
                      ? "Correct"
                      : "Incorrect"}

                  </td>

                  <td className="p-3">

                    <button
                      onClick={() =>
                        navigate(
                          `/analysis?index=${event.record_index}`
                        )
                      }
                      className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
                    >

                      <BrainCircuit size={16} />

                      Explain

                    </button>

                  </td>

                </tr>

              );

            })}


            {filtered.length === 0 && (

              <tr>

                <td
                  colSpan={8}
                  className="p-12 text-center text-slate-500"
                >

                  No matching traffic events.

                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>

  );

}