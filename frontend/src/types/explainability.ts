export interface GlobalFeatureImportance {
  feature: string;
  mean_abs_shap: number;
  relative_importance: number;
  rank: number;
}

export interface GlobalExplanation {
  model: string;
  method: string;
  sample_size: number;
  total_features: number;
  total_classes: number;
  aggregation: string;
  feature_importance: GlobalFeatureImportance[];
  execution_time_seconds: number;
}