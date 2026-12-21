export interface BatchPrediction {
  attack_type: string;
  confidence: number;
  status: "Normal" | "Attack";
  low_confidence: boolean;
  actual_label?: string;
  correct_prediction?: boolean;
}

export interface BatchSummary {
  total_records: number;
  normal_count: number;
  attack_count: number;
  low_confidence_count: number;
  attack_percentage: number;
  class_distribution: Record<string, number>;
  accuracy?: number;
}

export interface BatchResult {
  total_records: number;
  predictions: BatchPrediction[];
  execution_time_seconds: number;
  summary: BatchSummary;
}