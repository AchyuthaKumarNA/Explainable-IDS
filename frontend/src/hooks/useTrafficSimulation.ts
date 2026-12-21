import {
  useEffect,
  useRef,
  useState,
} from "react";

import api from "../services/api";

import type {
  SimulationMode,
  SimulationResponse,
  SimulationStats,
  TrafficEvent,
  TrafficTrend,
} from "../types/simulation";


const createInitialStats = (): SimulationStats => ({

  total: 0,
  normal: 0,
  attacks: 0,
  correct: 0,
  incorrect: 0,
  falsePositives: 0,
  falseNegatives: 0,
  lowConfidence: 0,
  totalPredictionTime: 0,
  classDistribution: {},

});


export default function useTrafficSimulation() {

  const [running, setRunning] = useState(false);

  const [speed, setSpeed] = useState(1000);

  const [mode, setMode] =
    useState<SimulationMode>("sequential");

  const [events, setEvents] =
    useState<TrafficEvent[]>([]);

  const [alerts, setAlerts] =
    useState<TrafficEvent[]>([]);

  const [stats, setStats] =
    useState<SimulationStats>(createInitialStats);

  const [trend, setTrend] =
    useState<TrafficTrend[]>([]);

  const [error, setError] = useState("");

  const [nextIndex, setNextIndex] = useState(0);

  const indexRef = useRef(0);

  const eventIdRef = useRef(0);

  const statsRef = useRef(createInitialStats());


  useEffect(() => {

    if (!running) return;

    let active = true;

    let timer: ReturnType<typeof setTimeout>;

    const controller = new AbortController();


    const processTraffic = async () => {

      if (!active) return;

      try {

        const response =
          await api.get<SimulationResponse>(
            "/api/simulation/next",
            {
              params: {
                index: indexRef.current,
                mode,
              },
              signal: controller.signal,
              timeout: 10000,
            }
          );

        if (!active) return;

        const data = response.data;

        indexRef.current = data.next_index;

        setNextIndex(data.next_index);

        eventIdRef.current += 1;


        const event: TrafficEvent = {

          ...data,

          event_id: eventIdRef.current,

          timestamp: new Date().toLocaleTimeString(),

        };


        const isAttack =
          data.prediction.status === "Attack";

        const isFalsePositive =
          data.actual_label === "BENIGN" &&
          isAttack;

        const isFalseNegative =
          data.actual_label !== "BENIGN" &&
          !isAttack;

        const label =
          data.prediction.attack_type;

        const previous = statsRef.current;


        const updated: SimulationStats = {

          total: previous.total + 1,

          normal:
            previous.normal + Number(!isAttack),

          attacks:
            previous.attacks + Number(isAttack),

          correct:
            previous.correct +
            Number(data.correct_prediction),

          incorrect:
            previous.incorrect +
            Number(!data.correct_prediction),

          falsePositives:
            previous.falsePositives +
            Number(isFalsePositive),

          falseNegatives:
            previous.falseNegatives +
            Number(isFalseNegative),

          lowConfidence:
            previous.lowConfidence +
            Number(data.prediction.low_confidence),

          totalPredictionTime:
            previous.totalPredictionTime +
            data.execution_time_seconds,

          classDistribution: {

            ...previous.classDistribution,

            [label]:
              (previous.classDistribution[label] ?? 0) + 1,

          },

        };


        statsRef.current = updated;

        setStats(updated);


        setEvents((previousEvents) =>

          [event, ...previousEvents].slice(0, 100)

        );


        if (isAttack) {

          setAlerts((previousAlerts) =>

            [event, ...previousAlerts].slice(0, 20)

          );

        }


        setTrend((previousTrend) => [

          ...previousTrend,

          {
            event: updated.total,
            normal: updated.normal,
            attacks: updated.attacks,
          },

        ].slice(-50));


        if (active) {

          timer = setTimeout(
            processTraffic,
            speed
          );

        }

      } catch {

        if (!active) return;

        setError(
          "Traffic simulation interrupted. " +
          "Check the backend connection and resume."
        );

        setRunning(false);

      }

    };


    processTraffic();


    return () => {

      active = false;

      clearTimeout(timer);

      controller.abort();

    };

  }, [running, speed, mode]);


  const start = () => {

    setError("");
    setRunning(true);

  };


  const pause = () => {

    setRunning(false);

  };


  const reset = () => {

    setRunning(false);

    setEvents([]);
    setAlerts([]);
    setTrend([]);
    setError("");

    indexRef.current = 0;
    eventIdRef.current = 0;

    setNextIndex(0);

    const initial = createInitialStats();

    statsRef.current = initial;

    setStats(initial);

  };


  return {

    running,
    speed,
    setSpeed,
    mode,
    setMode,
    events,
    alerts,
    stats,
    trend,
    error,
    nextIndex,
    start,
    pause,
    reset,

  };

}