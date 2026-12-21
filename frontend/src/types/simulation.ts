import type { Prediction } from "./analysis";

export type SimulationMode =
  | "sequential"
  | "random";

export interface SimulationInfo {
  dataset: string;
  simulation_type: string;
  total_records: number;
  supported_modes: SimulationMode[];
}

export interface SimulationResponse {
  record_index: number;
  next_index: number;
  prediction: Prediction;
  actual_label: string;
  correct_prediction: boolean;
  execution_time_seconds: number;
}

export interface TrafficEvent
  extends SimulationResponse {

  event_id: number;
  timestamp: string;
}

export interface SimulationStats {
  total: number;
  normal: number;
  attacks: number;
  correct: number;
  incorrect: number;
  falsePositives: number;
  falseNegatives: number;
  lowConfidence: number;
  totalPredictionTime: number;
  classDistribution: Record<string, number>;
}

export interface TrafficTrend {
  event: number;
  normal: number;
  attacks: number;
}