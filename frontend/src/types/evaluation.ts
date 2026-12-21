export interface ConfusionMatrixData {
  model: string;
  type: string;
  total_records: number;
  labels: string[];
  matrix: number[][];
}

export interface BinaryConfusionMatrix {
  model: string;
  type: string;
  labels: string[];
  matrix: number[][];
  true_negatives: number;
  false_positives: number;
  false_negatives: number;
  true_positives: number;
  false_positive_rate: number;
  attack_detection_rate: number;
}

export interface ClassMetric {
  class: string;
  precision: number;
  recall: number;
  f1_score: number;
  support: number;
}

export interface ClassificationReport {
  model: string;
  total_records: number;
  accuracy: number;

  macro_average: {
    precision: number;
    recall: number;
    f1_score: number;
  };

  class_metrics: ClassMetric[];
}