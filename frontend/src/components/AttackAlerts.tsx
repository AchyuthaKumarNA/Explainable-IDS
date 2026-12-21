import { useNavigate } from "react-router-dom";

import {
  ShieldAlert,
  ArrowUpRight,
} from "lucide-react";

import type {
  TrafficEvent,
} from "../types/simulation";


interface Props {
  alerts: TrafficEvent[];
}


export default function AttackAlerts({
  alerts,
}: Props) {

  const navigate = useNavigate();

  return (

    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">

      <div className="flex items-center gap-3 mb-5">

        <ShieldAlert
          className="text-red-400"
          size={24}
        />

        <div>

          <h2 className="text-xl font-semibold text-white">
            Recent Attack Alerts
          </h2>

          <p className="text-sm text-slate-400">
            Latest 20 predicted malicious events
          </p>

        </div>

      </div>


      <div className="space-y-3 max-h-[400px] overflow-y-auto">

        {alerts.length === 0 && (

          <div className="text-center text-slate-500 py-12">

            No attack alerts yet.

          </div>

        )}


        {alerts.map((alert) => (

          <div
            key={alert.event_id}
            className="bg-red-500/5 border border-red-500/20 rounded-lg p-4"
          >

            <div className="flex justify-between items-start gap-3">

              <div>

                <p className="text-red-400 font-semibold">

                  {alert.prediction.attack_type}

                </p>

                <p className="text-xs text-slate-400 mt-1">

                  Record #{alert.record_index}
                  {" · "}
                  {alert.timestamp}

                </p>

              </div>

              <button
                onClick={() =>
                  navigate(
                    `/analysis?index=${alert.record_index}`
                  )
                }
                className="text-blue-400 hover:text-blue-300"
                title="Investigate attack"
                aria-label="Investigate attack"
              >

                <ArrowUpRight size={20} />

              </button>

            </div>


            <div className="flex justify-between mt-3 text-sm">

              <span className="text-slate-400">
                Model Confidence
              </span>

              <span className="text-white">

                {alert.prediction.confidence.toFixed(2)}%

              </span>

            </div>


            {alert.prediction.low_confidence && (

              <p className="text-xs text-amber-400 mt-2">

                Low-confidence prediction — review recommended.

              </p>

            )}

          </div>

        ))}

      </div>


      <p className="text-xs text-slate-500 mt-4">

        Alerts represent model predictions from simulated
        traffic, not independently confirmed security incidents.

      </p>

    </div>

  );

}