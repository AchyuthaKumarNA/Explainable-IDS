export interface Prediction {
  attack_type: string;
  confidence: number;
  status: "Normal" | "Attack";
  low_confidence: boolean;
}

export interface ShapContribution {
  Feature: string;
  "Feature Value": number;
  "SHAP Value": number;
  Importance: number;
  Impact: string;
}

export interface SecurityReport {
  summary: string;
  attack_description: string;
  risk_level: "Low" | "Medium" | "High" | "Critical";
  key_indicators: string[];
  prediction_explanation: string;
  potential_impact: string[];
  recommended_actions: string[];
  uncertainty_note: string;
}

export interface Performance {
  prediction_and_shap_seconds: number;
  report_generation_seconds: number;
  total_seconds: number;
}

export interface AnalysisResult {
  prediction: Prediction;
  shap_explanation: ShapContribution[];
  base_value: number;
  model_output: number;
  security_report_status: string;
  security_report: SecurityReport | null;
  performance: Performance;
  actual_label: string;
  correct_prediction: boolean;
}