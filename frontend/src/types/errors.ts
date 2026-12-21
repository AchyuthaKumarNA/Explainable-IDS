export interface MisclassifiedRecord {
  record_index: number;
  "Actual Label": string;
  "Predicted Label": string;
  "Confidence (%)": number;
  Status: string;
  "Correct Prediction": boolean;
}

export interface ErrorAnalysisData {
  total_records: number;
  misclassified_count: number;
  misclassification_rate: number;
  records: MisclassifiedRecord[];
}

export type ErrorType =
  | "False Positive"
  | "False Negative"
  | "Attack Subtype Error";

export interface AnalyzedError
  extends MisclassifiedRecord {
  error_type: ErrorType;
}

export interface ConfusedPair {
  actual: string;
  predicted: string;
  count: number;
}