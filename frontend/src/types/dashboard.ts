export interface MulticlassMetric {
  Model: string;
  "Accuracy (%)": number;
  "Balanced Accuracy (%)": number;
  "Precision (%)": number;
  "Recall (%)": number;
  "F1-score (%)": number;
}

export interface BinaryMetric {
  Model: string;
  "Accuracy (%)": number;
  "Precision (%)": number;
  "Recall (%)": number;
  "F1-score (%)": number;
  "False Positive Rate (%)": number;
  "Missed Attacks": number;
  "False Alarms": number;
}

export interface ModelMetrics {
  model: string;
  dataset: string;
  evaluation_type: string;
  multiclass_metrics: MulticlassMetric[];
  binary_metrics: BinaryMetric[];
}

export interface DatasetStats {
  dataset: string;
  dataset_type: string;
  total_records: number;
  total_features: number;
  total_classes: number;
  normal_records: number;
  attack_records: number;
  class_distribution: Record<string, number>;
}